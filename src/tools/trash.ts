import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { get, post, del, textResult, msgResult } from "../client.js";
import { getProjectId, checkWritable } from "../config.js";

export function registerTrashTools(server: McpServer): void {
  server.tool(
    "list_trash",
    "List items in the project's recycle bin.",
    {
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
      type: z.enum(["api", "schema", "doc", "folder", "all"]).optional().describe("Filter by item type (default: all)"),
    },
    async ({ projectId, type }) => {
      const pid = getProjectId(projectId);
      const query: Record<string, string> = {};
      if (type && type !== "all") query.type = type;
      return textResult(await get(`projects/${pid}/trash`, query));
    },
  );

  server.tool(
    "restore_from_trash",
    "Restore a deleted item from the recycle bin.",
    {
      itemId: z.number().describe("Trashed item ID"),
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
    },
    async ({ itemId, projectId }) => {
      checkWritable();
      const pid = getProjectId(projectId);
      return textResult(await post(`projects/${pid}/trash/${itemId}/restore`));
    },
  );

  server.tool(
    "empty_trash",
    "Permanently delete all items in the recycle bin. This action cannot be undone.",
    {
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
    },
    async ({ projectId }) => {
      checkWritable();
      const pid = getProjectId(projectId);
      await del(`projects/${pid}/trash`);
      return msgResult("Trash emptied successfully.");
    },
  );
}
