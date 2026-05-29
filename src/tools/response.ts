import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { get, post, put, del, textResult, msgResult } from "../client.js";
import { checkWritable } from "../config.js";

export function registerResponseTools(server: McpServer): void {
  server.tool(
    "list_responses",
    "List response examples for an API endpoint.",
    {
      apiId: z.number().describe("API endpoint ID"),
    },
    async ({ apiId }) => {
      return textResult(await get(`api-details/${apiId}/responses`));
    },
  );

  server.tool(
    "manage_response",
    "Create, get, update, or delete a response example.",
    {
      action: z.enum(["create", "get", "update", "delete"]).describe("Operation"),
      responseId: z.number().optional().describe("Response ID (for get/update/delete)"),
      apiId: z.number().optional().describe("API endpoint ID (for create)"),
      data: z.record(z.unknown()).optional().describe("Response data: name, statusCode, contentType, jsonSchema, examples, etc."),
    },
    async ({ action, responseId, apiId, data }) => {
      if (action === "get" && responseId) {
        return textResult(await get(`api-responses/${responseId}`));
      }
      checkWritable();
      if (action === "create" && apiId) {
        return textResult(await post(`api-details/${apiId}/responses`, data));
      }
      if (action === "update" && responseId) {
        return textResult(await put(`api-responses/${responseId}`, data));
      }
      if (action === "delete" && responseId) {
        await del(`api-responses/${responseId}`);
        return msgResult(`Response ${responseId} deleted.`);
      }
      return msgResult("Invalid parameters for action: " + action);
    },
  );
}
