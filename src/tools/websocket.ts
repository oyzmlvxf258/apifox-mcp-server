import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { get, post, put, del, textResult, msgResult } from "../client.js";
import { getProjectId, checkWritable } from "../config.js";

export function registerWebSocketTools(server: McpServer): void {
  server.tool(
    "list_websocket_apis",
    "List WebSocket API endpoints in the current project.",
    {
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
      keyword: z.string().optional().describe("Search keyword for name or path"),
    },
    async ({ projectId, keyword }) => {
      const pid = getProjectId(projectId);
      let data = await get<any[]>(`projects/${pid}/websocket-apis`);
      if (Array.isArray(data) && keyword) {
        const kw = keyword.toLowerCase();
        data = data.filter(
          (a: any) =>
            (a.name ?? "").toLowerCase().includes(kw) ||
            (a.path ?? "").toLowerCase().includes(kw),
        );
      }
      return textResult(data);
    },
  );

  server.tool(
    "get_websocket_api",
    "Get full details of a single WebSocket API endpoint by ID.",
    {
      apiId: z.number().describe("WebSocket API endpoint ID"),
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
    },
    async ({ apiId, projectId }) => {
      return textResult(await get(`projects/${getProjectId(projectId)}/websocket-apis/${apiId}`));
    },
  );

  server.tool(
    "manage_websocket_api",
    "Create, update, delete, or duplicate a WebSocket API endpoint.",
    {
      action: z.enum(["create", "update", "delete", "duplicate"]).describe("Operation"),
      apiId: z.number().optional().describe("WebSocket API ID (for update/delete/duplicate)"),
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
      data: z.record(z.unknown()).optional().describe("WebSocket API data: name, path, description, etc."),
    },
    async ({ action, apiId, projectId, data }) => {
      checkWritable();
      const pid = getProjectId(projectId);
      if (action === "create") {
        return textResult(await post(`projects/${pid}/websocket-apis`, data));
      }
      if (action === "update" && apiId) {
        return textResult(await put(`projects/${pid}/websocket-apis/${apiId}`, data));
      }
      if (action === "delete" && apiId) {
        await del(`projects/${pid}/websocket-apis/${apiId}`);
        return msgResult(`WebSocket API ${apiId} deleted.`);
      }
      if (action === "duplicate" && apiId) {
        return textResult(await post(`projects/${pid}/websocket-apis/${apiId}/duplicate`));
      }
      return msgResult("Invalid parameters for action: " + action);
    },
  );
}
