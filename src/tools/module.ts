import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { get, post, put, del, textResult, msgResult } from "../client.js";
import { getProjectId, checkWritable } from "../config.js";

export function registerModuleTools(server: McpServer): void {
  server.tool(
    "list_modules",
    "List all modules in the current project. Each module corresponds to one standard OAS file.",
    {
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
    },
    async ({ projectId }) => {
      return textResult(await get(`projects/${getProjectId(projectId)}/modules`));
    },
  );

  server.tool(
    "get_module",
    "Get details of a specific module.",
    {
      moduleId: z.number().describe("Module ID"),
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
    },
    async ({ moduleId, projectId }) => {
      return textResult(await get(`projects/${getProjectId(projectId)}/modules/${moduleId}`));
    },
  );

  server.tool(
    "manage_module",
    "Create, update, or delete a module.",
    {
      action: z.enum(["create", "update", "delete"]).describe("Operation"),
      moduleId: z.number().optional().describe("Module ID (for update/delete)"),
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
      data: z.record(z.unknown()).optional().describe("Module data: name, description, variables, etc."),
    },
    async ({ action, moduleId, projectId, data }) => {
      checkWritable();
      const pid = getProjectId(projectId);
      if (action === "create") {
        return textResult(await post(`projects/${pid}/modules`, data));
      }
      if (action === "update" && moduleId) {
        return textResult(await put(`projects/${pid}/modules/${moduleId}`, data));
      }
      if (action === "delete" && moduleId) {
        await del(`projects/${pid}/modules/${moduleId}`);
        return msgResult(`Module ${moduleId} deleted.`);
      }
      return msgResult("Invalid parameters for action: " + action);
    },
  );
}
