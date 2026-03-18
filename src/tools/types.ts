import { z } from 'zod';
import type { AxiosInstance } from 'axios';

export interface McpToolDefinition {
  name: string;
  description: string;
  /**
   * JSON Schema object exposed to the MCP client.
   */
  inputSchema: any;
  /**
   * Zod schema used internally for validation.
   */
  validator: z.ZodTypeAny;
  handler: (input: unknown, client: AxiosInstance) => Promise<unknown>;
}


