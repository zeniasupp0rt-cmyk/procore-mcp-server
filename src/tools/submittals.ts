import type { AxiosInstance } from 'axios';
import { z } from 'zod';
import type { McpToolDefinition } from './types.js';

const projectIdValidator = z.object({
  project_id: z.number().int().positive(),
});

const submittalIdValidator = projectIdValidator.extend({
  id: z.number().int().positive(),
});

const createSubmittalValidator = projectIdValidator.extend({
  payload: z.record(z.any(), {
    description: 'Raw payload object to send to Procore create Submittal endpoint.',
  }),
});

export function getSubmittalTools(): McpToolDefinition[] {
  const tools: McpToolDefinition[] = [
    {
      name: 'list_submittals',
      description: 'List submittals for a project.',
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
        const res = await client.get(`/rest/v1.0/projects/${args.project_id}/submittals`);
        return res.data;
      },
    },
    {
      name: 'get_submittal',
      description: 'Get a single submittal by ID within a project.',
      inputSchema: {
        type: 'object',
        properties: {
          project_id: {
            type: 'integer',
            description: 'Project ID.',
          },
          id: {
            type: 'integer',
            description: 'Submittal ID.',
          },
        },
        required: ['project_id', 'id'],
      },
      validator: submittalIdValidator,
      handler: async (input: unknown, client: AxiosInstance) => {
        const args = submittalIdValidator.parse(input);
        const res = await client.get(
          `/rest/v1.0/projects/${args.project_id}/submittals/${args.id}`,
        );
        return res.data;
      },
    },
    {
      name: 'create_submittal',
      description:
        'Create a new submittal in a project. The payload should match Procore API fields for submittals.',
      inputSchema: {
        type: 'object',
        properties: {
          project_id: {
            type: 'integer',
            description: 'Project ID.',
          },
          payload: {
            type: 'object',
            description: 'Raw JSON payload for Procore create Submittal endpoint.',
            additionalProperties: true,
          },
        },
        required: ['project_id', 'payload'],
      },
      validator: createSubmittalValidator,
      handler: async (input: unknown, client: AxiosInstance) => {
        const args = createSubmittalValidator.parse(input);
        const res = await client.post(
          `/rest/v1.0/projects/${args.project_id}/submittals`,
          args.payload,
        );
        return res.data;
      },
    },
  ];

  return tools;
}

