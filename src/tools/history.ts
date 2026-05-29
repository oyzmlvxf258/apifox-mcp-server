import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { get, textResult } from "../client.js";
import { getProjectId } from "../config.js";

export function registerHistoryTools(server: McpServer): void {
  server.tool(
    "list_api_changes",
    "List change history for an API endpoint or the entire project.",
    {
      apiId: z.number().optional().describe("API endpoint ID (omit for project-wide changes)"),
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
      page: z.number().optional().describe("Page number (default 1)"),
      pageSize: z.number().optional().describe("Page size (default 20)"),
    },
    async ({ apiId, projectId, page, pageSize }) => {
      const pid = getProjectId(projectId);
      const query: Record<string, string | number> = {
        page: page ?? 1,
        pageSize: pageSize ?? 20,
      };
      if (apiId) {
        return textResult(await get(`api-details/${apiId}/changes`, query));
      }
      return textResult(await get(`projects/${pid}/changelogs`, query));
    },
  );

  server.tool(
    "get_change_detail",
    "Get details of a specific change/revision.",
    {
      changeId: z.number().describe("Change/revision ID"),
    },
    async ({ changeId }) => {
      return textResult(await get(`api-changes/${changeId}`));
    },
  );
}
