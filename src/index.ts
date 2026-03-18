import dotenv from 'dotenv';
dotenv.config();

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import axios, { AxiosError } from 'axios';

import { createProcoreClient, getBaseUrl } from './auth.js';
import type { McpToolDefinition } from './tools/types.js';
import { getProjectTools } from './tools/projects.js';
import { getRfiTools } from './tools/rfis.js';
import { getSubmittalTools } from './tools/submittals.js';
import { getDocumentTools } from './tools/documents.js';
import { getBudgetTools } from './tools/budget.js';

async function main() {
  const client = await createProcoreClient();

  const toolDefinitions: McpToolDefinition[] = [
    ...getProjectTools(),
    ...getRfiTools(),
    ...getSubmittalTools(),
    ...getDocumentTools(),
    ...getBudgetTools(),
  ];

  const toolsByName: Record<string, McpToolDefinition> = {};
  for (const tool of toolDefinitions) {
    toolsByName[tool.name] = tool;
  }

  const server = new Server(
    {
      name: 'procore-mcp-server',
      version: '1.0.0',
    },
    {
      capabilities: {
        tools: {},
      },
    },
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
      tools: toolDefinitions.map((tool) => ({
        name: tool.name,
        description: tool.description,
        inputSchema: tool.inputSchema,
      })),
    };
  });

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const toolName = request.params.name;
    const tool = toolsByName[toolName];

    if (!tool) {
      return {
        content: [
          {
            type: 'application/json',
            json: {
              error: 'tool_not_found',
              message: `Tool ${toolName} is not defined.`,
            },
          },
        ],
        isError: true,
      };
    }

    const args = request.params.arguments ?? {};

    try {
      const validated = tool.validator.parse(args);
      const result = await tool.handler(validated, client);
      return {
        content: [
          {
            type: 'application/json',
            json: result,
          },
        ],
      };
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const axiosErr = err as AxiosError<any>;
        const status = axiosErr.response?.status;

        if (status === 401) {
          return wrapError('unauthorized', 'Procore API returned 401 Unauthorized.', axiosErr);
        }

        if (status === 403) {
          return wrapError('forbidden', 'Procore API returned 403 Forbidden.', axiosErr);
        }

        if (status === 404) {
          return wrapError('not_found', 'Procore API returned 404 Not Found.', axiosErr);
        }

        if (status === 429) {
          return wrapError('rate_limited', 'Procore API returned 429 Rate Limit Exceeded.', axiosErr);
        }

        return wrapError('procore_api_error', 'Error calling Procore API.', axiosErr);
      }

      if (err instanceof Error) {
        return wrapError('tool_error', err.message, err);
      }

      return wrapError('tool_error', 'Unknown error occurred while executing tool.', err);
    }
  });

  const transport = new StdioServerTransport();
  await server.connect(transport);

  // eslint-disable-next-line no-console
  console.error(
    `Procore MCP server started. Base URL: ${getBaseUrl()}. Waiting for MCP client connection...`,
  );
}

function wrapError(
  code: string,
  message: string,
  error: unknown,
): {
  content: Array<{ type: 'application/json'; json: unknown }>;
  isError: true;
} {
  const detail: any = {
    error: code,
    message,
  };

  if (axios.isAxiosError(error)) {
    detail.status = error.response?.status;
    detail.statusText = error.response?.statusText;
    detail.url = error.config?.url;
    detail.method = error.config?.method;
    detail.data = error.response?.data;
  } else if (error instanceof Error) {
    detail.stack = error.stack;
  }

  return {
    content: [
      {
        type: 'application/json',
        json: detail,
      },
    ],
    isError: true,
  };
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Fatal error starting Procore MCP server', err);
  process.exit(1);
});

