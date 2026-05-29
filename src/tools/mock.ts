import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { get, post, put, del, textResult, msgResult } from "../client.js";
import { getProjectId, checkWritable } from "../config.js";

export function registerMockTools(server: McpServer): void {
  server.tool(
    "list_mocks",
    "List mock rules for the current project, optionally filtered by API ID.",
    {
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
      apiId: z.number().optional().describe("Filter by API endpoint ID"),
    },
    async ({ projectId, apiId }) => {
      const pid = getProjectId(projectId);
      const query: Record<string, number> = { projectId: pid };
      if (apiId) query.apiDetailId = apiId;
      return textResult(await get(`api-mocks`, query));
    },
  );

  server.tool(
    "manage_mock",
    "Create, get, update, delete, duplicate, or toggle a mock rule.",
    {
      action: z.enum(["create", "get", "update", "delete", "duplicate", "toggle"]).describe("Operation"),
      mockId: z.number().optional().describe("Mock ID (for get/update/delete/duplicate/toggle)"),
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
      data: z.record(z.unknown()).optional().describe("Mock data: name, apiDetailId, enabled, statusCode, responseBody, conditions"),
    },
    async ({ action, mockId, projectId, data }) => {
      if (action === "get" && mockId) {
        return textResult(await get(`api-mocks/${mockId}`));
      }
      checkWritable();
      const pid = getProjectId(projectId);
      if (action === "create") {
        return textResult(await post(`api-mocks`, { ...data, projectId: pid }));
      }
      if (action === "update" && mockId) {
        return textResult(await put(`api-mocks/${mockId}`, data));
      }
      if (action === "delete" && mockId) {
        await del(`api-mocks/${mockId}`);
        return msgResult(`Mock ${mockId} deleted.`);
      }
      if (action === "duplicate" && mockId) {
        return textResult(await post(`duplicate-api-mocks`, { id: mockId }));
      }
      if (action === "toggle" && mockId) {
        return textResult(await put(`api-mocks/${mockId}/status`, data ?? {}));
      }
      return msgResult("Invalid parameters for action: " + action);
    },
  );
}
