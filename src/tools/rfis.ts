import type { AxiosInstance } from 'axios';
import { z } from 'zod';
import type { McpToolDefinition } from './types.js';

const projectWithIdValidator = z.object({
  project_id: z.number().int().positive(),
});

const rfiIdValidator = projectWithIdValidator.extend({
  id: z.number().int().positive(),
});

const createRfiValidator = projectWithIdValidator.extend({
  payload: z.record(z.any(), {
    description: 'Raw payload object to send to Procore create RFI endpoint.',
  }),
});

export function getRfiTools(): McpToolDefinition[] {
  const tools: McpToolDefinition[] = [
    {
      name: 'list_rfis',
      description: 'List RFIs for a project.',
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
      validator: projectWithIdValidator,
      handler: async (input: unknown, client: AxiosInstance) => {
        const args = projectWithIdValidator.parse(input);
        const res = await client.get(`/rest/v1.0/projects/${args.project_id}/rfis`);
        return res.data;
      },
    },
    {
      name: 'get_rfi',
      description: 'Get a single RFI by ID within a project.',
      inputSchema: {
        type: 'object',
        properties: {
          project_id: {
            type: 'integer',
            description: 'Project ID.',
          },
          id: {
            type: 'integer',
            description: 'RFI ID.',
          },
        },
        required: ['project_id', 'id'],
      },
      validator: rfiIdValidator,
      handler: async (input: unknown, client: AxiosInstance) => {
        const args = rfiIdValidator.parse(input);
        const res = await client.get(`/rest/v1.0/projects/${args.project_id}/rfis/${args.id}`);
        return res.data;
      },
    },
    {
      name: 'create_rfi',
      description:
        'Create a new RFI in a project. The payload should match Procore API fields for RFIs.',
      inputSchema: {
        type: 'object',
        properties: {
          project_id: {
            type: 'integer',
            description: 'Project ID.',
          },
          payload: {
            type: 'object',
            description: 'Raw JSON payload for Procore create RFI endpoint.',
            additionalProperties: true,
          },
        },
        required: ['project_id', 'payload'],
      },
      validator: createRfiValidator,
      handler: async (input: unknown, client: AxiosInstance) => {
        const args = createRfiValidator.parse(input);
        const res = await client.post(
          `/rest/v1.0/projects/${args.project_id}/rfis`,
          args.payload,
        );
        return res.data;
      },
    },
  ];

  return tools;
}

