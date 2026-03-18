import type { AxiosInstance } from 'axios';
import { z } from 'zod';
import type { McpToolDefinition } from './types.js';

const listProjectsValidator = z.object({
  company_id: z.number().int().positive().optional(),
});

const getProjectValidator = z.object({
  id: z.number().int().positive(),
});

export function getProjectTools(): McpToolDefinition[] {
  const tools: McpToolDefinition[] = [
    {
      name: 'list_projects',
      description: 'List Procore projects for the authenticated client. Optionally filter by company_id.',
      inputSchema: {
        type: 'object',
        properties: {
          company_id: {
            type: 'integer',
            description: 'Optional company ID to filter projects.',
          },
        },
        required: [],
      },
      validator: listProjectsValidator,
      handler: async (input: unknown, client: AxiosInstance) => {
        const args = listProjectsValidator.parse(input);
        const params: Record<string, unknown> = {};
        if (args.company_id) {
          params.company_id = args.company_id;
        }

        const res = await client.get('/rest/v1.0/projects', { params });
        return res.data;
      },
    },
    {
      name: 'get_project',
      description: 'Get details for a single Procore project by ID.',
      inputSchema: {
        type: 'object',
        properties: {
          id: {
            type: 'integer',
            description: 'Project ID.',
          },
        },
        required: ['id'],
      },
      validator: getProjectValidator,
      handler: async (input: unknown, client: AxiosInstance) => {
        const args = getProjectValidator.parse(input);
        const res = await client.get(`/rest/v1.0/projects/${args.id}`);
        return res.data;
      },
    },
  ];

  return tools;
}

