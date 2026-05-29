import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { get, post, put, del, textResult, msgResult } from "../client.js";
import { getProjectId, checkWritable } from "../config.js";

export function registerGitSyncTools(server: McpServer): void {
  server.tool(
    "get_git_sync_config",
    "Get the Git sync configuration for a project.",
    {
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
    },
    async ({ projectId }) => {
      return textResult(await get(`projects/${getProjectId(projectId)}/git-sync/sync-config`));
    },
  );

  server.tool(
    "manage_git_sync",
    "List branches, view commits, browse file tree, or force sync.",
    {
      action: z.enum(["branches", "commits", "file_tree", "force_sync"]).describe("Operation"),
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
      branch: z.string().optional().describe("Branch name (for commits/file_tree)"),
    },
    async ({ action, projectId, branch }) => {
      const id = getProjectId(projectId);
      if (action === "branches") {
        return textResult(await get(`projects/${id}/git-sync/branches`));
      }
      if (action === "commits") {
        return textResult(await get(`projects/${id}/git-sync/commits`, branch ? { branch } : undefined));
      }
      if (action === "file_tree") {
        return textResult(await get(`projects/${id}/git-sync/file-tree`, branch ? { branch } : undefined));
      }
      if (action === "force_sync") {
        checkWritable();
        return textResult(await post(`projects/${id}/git-sync/force-sync`));
      }
      return msgResult("Invalid action: " + action);
    },
  );

  server.tool(
    "list_sprint_branches",
    "List sprint (iteration) branches for a project.",
    {
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
    },
    async ({ projectId }) => {
      return textResult(await get(`projects/${getProjectId(projectId)}/sprint-branches`));
    },
  );

  server.tool(
    "manage_sprint_branch",
    "Create, get, update, delete, or merge a sprint branch.",
    {
      action: z.enum(["create", "get", "update", "delete", "merge"]).describe("Operation"),
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
      branchId: z.number().optional().describe("Branch ID (for get/update/delete/merge)"),
      data: z.record(z.unknown()).optional().describe("Branch data: name, baseBranch, etc."),
    },
    async ({ action, projectId, branchId, data }) => {
      const pid = getProjectId(projectId);
      if (action === "get" && branchId) {
        return textResult(await get(`projects/${pid}/sprint-branches/${branchId}`));
      }
      checkWritable();
      if (action === "create") {
        return textResult(await post(`projects/${pid}/sprint-branches`, data));
      }
      if (action === "update" && branchId) {
        return textResult(await put(`projects/${pid}/sprint-branches/${branchId}`, data));
      }
      if (action === "delete" && branchId) {
        await del(`projects/${pid}/sprint-branches/${branchId}`);
        return msgResult(`Sprint branch ${branchId} deleted.`);
      }
      if (action === "merge" && branchId) {
        return textResult(await post(`projects/${pid}/sprint-branches/${branchId}/merge`, data));
      }
      return msgResult("Invalid parameters for action: " + action);
    },
  );

  server.tool(
    "manage_security_scheme",
    "List, create, get, update, or delete API security schemes (OAuth2, API Key, etc.).",
    {
      action: z.enum(["list", "create", "get", "update", "delete"]).describe("Operation"),
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
      schemeId: z.number().optional().describe("Scheme ID (for get/update/delete)"),
      data: z.record(z.unknown()).optional().describe("Security scheme data"),
    },
    async ({ action, projectId, schemeId, data }) => {
      const pid = getProjectId(projectId);
      if (action === "list") {
        return textResult(await get(`projects/${pid}/security-schemes`));
      }
      if (action === "get" && schemeId) {
        return textResult(await get(`projects/${pid}/security-schemes/${schemeId}`));
      }
      checkWritable();
      if (action === "create") {
        return textResult(await post(`projects/${pid}/security-schemes`, data));
      }
      if (action === "update" && schemeId) {
        return textResult(await put(`projects/${pid}/security-schemes/${schemeId}`, data));
      }
      if (action === "delete" && schemeId) {
        await del(`projects/${pid}/security-schemes/${schemeId}`);
        return msgResult(`Security scheme ${schemeId} deleted.`);
      }
      return msgResult("Invalid parameters for action: " + action);
    },
  );
}
