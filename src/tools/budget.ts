import type { AxiosInstance } from 'axios';
import { z } from 'zod';
import type { McpToolDefinition } from './types.js';

const projectIdValidator = z.object({
  project_id: z.number().int().positive(),
});

export function getBudgetTools(): McpToolDefinition[] {
  const tools: McpToolDefinition[] = [
    {
      name: 'list_budget_line_items',
      description: 'List budget line items for a project.',
      inputSchema: {
        type: 'object',
        properties: {
          project_id: {
            type: 'integer',
            description: 'Project ID.',
          },
        },
        required: ['project_id'],
      },
      validator: projectIdValidator,
      handler: async (input: unknown, client: AxiosInstance) => {
        const args = projectIdValidator.parse(input);
        const res = await client.get(
          `/rest/v1.0/projects/${args.project_id}/budget_line_items`,
        );
        return res.data;
      },
    },
    {
      name: 'get_budget_summary',
      description: 'Get overall budget summary for a project.',
      inputSchema: {
        type: 'object',
        properties: {
          project_id: {
            type: 'integer',
            description: 'Project ID.',
          },
        },
        required: ['project_id'],
      },
      validator: projectIdValidator,
      handler: async (input: unknown, client: AxiosInstance) => {
        const args = projectIdValidator.parse(input);
        const res = await client.get(`/rest/v1.0/projects/${args.project_id}/budget_summary`);
        return res.data;
      },
    },
  ];

  return tools;
}

