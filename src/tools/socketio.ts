import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { get, post, put, del, textResult, msgResult } from "../client.js";
import { getProjectId, checkWritable } from "../config.js";

export function registerSocketIOTools(server: McpServer): void {
  server.tool(
    "list_socketio_apis",
    "List Socket.IO API endpoints in the current project.",
    {
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
      keyword: z.string().optional().describe("Search keyword for name or path"),
    },
    async ({ projectId, keyword }) => {
      const pid = getProjectId(projectId);
      let data = await get<any[]>(`projects/${pid}/socket-io-apis`);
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
    "get_socketio_api",
    "Get full details of a single Socket.IO API endpoint by ID.",
    {
      apiId: z.number().describe("Socket.IO API endpoint ID"),
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
    },
    async ({ apiId, projectId }) => {
      return textResult(await get(`projects/${getProjectId(projectId)}/socket-io-apis/${apiId}`));
    },
  );

  server.tool(
    "manage_socketio_api",
    "Create, update, delete, or duplicate a Socket.IO API endpoint.",
    {
      action: z.enum(["create", "update", "delete", "duplicate"]).describe("Operation"),
      apiId: z.number().optional().describe("Socket.IO API ID (for update/delete/duplicate)"),
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
      data: z.record(z.unknown()).optional().describe("Socket.IO API data: name, path, event, description, parameters, etc."),
    },
    async ({ action, apiId, projectId, data }) => {
      checkWritable();
      const pid = getProjectId(projectId);
      if (action === "create") {
        return textResult(await post(`projects/${pid}/socket-io-apis`, data));
      }
      if (action === "update" && apiId) {
        return textResult(await put(`projects/${pid}/socket-io-apis/${apiId}`, data));
      }
      if (action === "delete" && apiId) {
        await del(`projects/${pid}/socket-io-apis/${apiId}`);
        return msgResult(`Socket.IO API ${apiId} deleted.`);
      }
      if (action === "duplicate" && apiId) {
        return textResult(await post(`projects/${pid}/socket-io-apis/${apiId}/duplicate`));
      }
      return msgResult("Invalid parameters for action: " + action);
    },
  );
}
