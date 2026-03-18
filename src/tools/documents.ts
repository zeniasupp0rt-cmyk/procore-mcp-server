import type { AxiosInstance } from 'axios';
import { z } from 'zod';
import type { McpToolDefinition } from './types.js';

const projectIdValidator = z.object({
  project_id: z.number().int().positive(),
});

export function getDocumentTools(): McpToolDefinition[] {
  const tools: McpToolDefinition[] = [
    {
      name: 'list_folders',
      description: 'List document folders for a project.',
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
        const res = await client.get(`/rest/v1.0/projects/${args.project_id}/folders`);
        return res.data;
      },
    },
    {
      name: 'list_files',
      description: 'List document files for a project.',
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
        const res = await client.get(`/rest/v1.0/projects/${args.project_id}/files`);
        return res.data;
      },
    },
  ];

  return tools;
}

