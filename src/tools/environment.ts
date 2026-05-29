import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { get, post, put, del, textResult, msgResult } from "../client.js";
import { getProjectId, checkWritable } from "../config.js";

export function registerEnvironmentTools(server: McpServer): void {
  server.tool(
    "list_environments",
    "List all environments in the current project.",
    {
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
    },
    async ({ projectId }) => {
      return textResult(await get(`projects/${getProjectId(projectId)}/environments`));
    },
  );

  server.tool(
    "manage_environment",
    "Create, get, update, delete, or duplicate an environment.",
    {
      action: z.enum(["create", "get", "update", "delete", "duplicate"]).describe("Operation"),
      envId: z.number().optional().describe("Environment ID (for get/update/delete/duplicate)"),
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
      data: z.record(z.unknown()).optional().describe("Environment data: name, baseUrls, variables"),
    },
    async ({ action, envId, projectId, data }) => {
      if (action === "get" && envId) {
        return textResult(await get(`environments/${envId}`));
      }
      checkWritable();
      const pid = getProjectId(projectId);
      if (action === "create") {
        return textResult(await post(`environments`, { ...data, projectId: pid }));
      }
      if (action === "update" && envId) {
        return textResult(await put(`environments/${envId}`, data));
      }
      if (action === "delete" && envId) {
        await del(`environments/${envId}`);
        return msgResult(`Environment ${envId} deleted.`);
      }
      if (action === "duplicate" && envId) {
        return textResult(await post(`environments/duplicate`, { id: envId }));
      }
      return msgResult("Invalid parameters for action: " + action);
    },
  );

  server.tool(
    "manage_global_variables",
    "Get or update global variables for the current project.",
    {
      action: z.enum(["get", "update"]).describe("Operation"),
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
      variables: z.record(z.unknown()).optional().describe("Variables data (for update)"),
    },
    async ({ action, projectId, variables }) => {
      const pid = getProjectId(projectId);
      if (action === "get") {
        return textResult(await get(`global-variables`, { projectId: pid }));
      }
      checkWritable();
      return textResult(await put(`global-variables`, { projectId: pid, ...variables }));
    },
  );

  server.tool(
    "manage_common_parameters",
    "List, create, update, or delete common (shared) request parameters.",
    {
      action: z.enum(["list", "create", "update", "delete"]).describe("Operation"),
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
      parameterId: z.number().optional().describe("Parameter ID (for update/delete)"),
      data: z.record(z.unknown()).optional().describe("Parameter data (for create/update)"),
    },
    async ({ action, projectId, parameterId, data }) => {
      const pid = getProjectId(projectId);
      if (action === "list") {
        return textResult(await get(`projects/${pid}/common-parameters`));
      }
      checkWritable();
      if (action === "create") {
        return textResult(await post(`common-parameters`, { ...data, projectId: pid }));
      }
      if (action === "update" && parameterId) {
        return textResult(await put(`common-parameters/${parameterId}`, data));
      }
      if (action === "delete" && parameterId) {
        await del(`common-parameters/${parameterId}`);
        return msgResult(`Parameter ${parameterId} deleted.`);
      }
      return msgResult("Invalid parameters for action: " + action);
    },
  );

  server.tool(
    "get_team_variables",
    "Get team-level variables.",
    {
      teamId: z.number().describe("Team ID"),
    },
    async ({ teamId }) => {
      return textResult(await get(`teams/${teamId}/team-variables`));
    },
  );
}
