import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { get, post, put, del, textResult, msgResult } from "../client.js";
import { getProjectId, checkWritable } from "../config.js";

export function registerApiTools(server: McpServer): void {
  server.tool(
    "list_apis",
    "List HTTP API endpoints in the current project with optional search and pagination.",
    {
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
      keyword: z.string().optional().describe("Search keyword for name or path"),
      page: z.number().optional().describe("Page number (default 1)"),
      pageSize: z.number().optional().describe("Page size (default 20)"),
    },
    async ({ projectId, keyword, page, pageSize }) => {
      const id = getProjectId(projectId);
      let data = await get<any[]>(`projects/${id}/http-apis`);
      if (Array.isArray(data)) {
        data = data.map((a: any) => ({
          id: a.id,
          name: a.name,
          method: a.method,
          path: a.path,
          status: a.status,
          folderId: a.folderId,
          tags: a.tags,
        }));
        if (keyword) {
          const kw = keyword.toLowerCase();
          data = data.filter(
            (a: any) =>
              (a.name ?? "").toLowerCase().includes(kw) ||
              (a.path ?? "").toLowerCase().includes(kw),
          );
        }
        const p = page ?? 1;
        const ps = pageSize ?? 200;
        const start = (p - 1) * ps;
        const paged = data.slice(start, start + ps);
        return textResult({ total: data.length, page: p, pageSize: ps, items: paged });
      }
      return textResult(data);
    },
  );

  server.tool(
    "get_api",
    "Get full details of a single HTTP API endpoint by ID.",
    {
      apiId: z.number().describe("API endpoint ID"),
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
    },
    async ({ apiId, projectId }) => {
      const pid = getProjectId(projectId);
      return textResult(await get(`projects/${pid}/http-apis/${apiId}`));
    },
  );

  server.tool(
    "get_api_tree",
    "Get the API tree structure (folders + endpoints). Falls back to flat list if tree endpoint is unavailable.",
    {
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
    },
    async ({ projectId }) => {
      const id = getProjectId(projectId);
      try {
        return textResult(await get(`projects/${id}/api-tree-list`));
      } catch {
        return textResult(await get(`projects/${id}/http-apis`));
      }
    },
  );

  server.tool(
    "manage_api",
    "Create, update, duplicate, or delete an HTTP API endpoint.",
    {
      action: z.enum(["create", "update", "duplicate", "delete"]).describe("Operation"),
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
      apiId: z.number().optional().describe("API ID (for update/duplicate/delete)"),
      data: z.record(z.unknown()).optional().describe("API data: name, method, path, description, parameters, requestBody, responses, folderId, status, tags, etc."),
    },
    async ({ action, projectId, apiId, data }) => {
      checkWritable();
      const pid = getProjectId(projectId);
      if (action === "create") {
        return textResult(await post(`projects/${pid}/http-apis`, data));
      }
      if (action === "update" && apiId) {
        return textResult(await put(`projects/${pid}/http-apis/${apiId}`, data));
      }
      if (action === "duplicate" && apiId) {
        return textResult(await post(`duplicate-api-detail`, { id: apiId }));
      }
      if (action === "delete" && apiId) {
        await del(`projects/${pid}/http-apis/${apiId}`);
        return msgResult(`API ${apiId} deleted.`);
      }
      return msgResult("Invalid parameters for action: " + action);
    },
  );

  server.tool(
    "manage_api_folder",
    "Create, get, update, delete, or list API folders.",
    {
      action: z.enum(["list", "create", "get", "update", "delete"]).describe("Operation"),
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
      folderId: z.number().optional().describe("Folder ID (for get/update/delete)"),
      name: z.string().optional().describe("Folder name (for create/update)"),
      parentId: z.number().optional().describe("Parent folder ID (for create)"),
      data: z.record(z.unknown()).optional().describe("Folder data: name, parentId, preProcessors, postProcessors, auth, description, etc."),
    },
    async ({ action, projectId, folderId, name, parentId, data }) => {
      const pid = getProjectId(projectId);
      if (action === "list") {
        return textResult(await get(`projects/${pid}/api-detail-folders`));
      }
      if (action === "get" && folderId) {
        return textResult(await get(`projects/${pid}/api-detail-folders/${folderId}`));
      }
      checkWritable();
      if (action === "create") {
        const body = data ?? { name, parentId: parentId ?? 0 };
        return textResult(await post(`projects/${pid}/api-detail-folders`, body));
      }
      if (action === "update" && folderId) {
        const body = data ?? { name };
        return textResult(await put(`projects/${pid}/api-detail-folders/${folderId}`, body));
      }
      if (action === "delete" && folderId) {
        await del(`projects/${pid}/api-detail-folders/${folderId}`);
        return msgResult(`Folder ${folderId} deleted.`);
      }
      return msgResult("Invalid parameters for action: " + action);
    },
  );

  server.tool(
    "list_api_cases",
    "List test cases for a specific API endpoint.",
    {
      apiId: z.number().describe("API endpoint ID"),
    },
    async ({ apiId }) => {
      return textResult(await get(`api-details/${apiId}/cases`));
    },
  );

  server.tool(
    "manage_api_case",
    "Create, get, update, delete, or duplicate an API endpoint case.",
    {
      action: z.enum(["create", "get", "update", "delete", "duplicate"]).describe("Operation"),
      caseId: z.number().optional().describe("Case ID (for get/update/delete/duplicate)"),
      data: z.record(z.unknown()).optional().describe("Case data (for create/update)"),
    },
    async ({ action, caseId, data }) => {
      if (action === "get" && caseId) {
        return textResult(await get(`api-cases/${caseId}`));
      }
      checkWritable();
      if (action === "create") {
        return textResult(await post(`api-cases`, data));
      }
      if (action === "update" && caseId) {
        return textResult(await put(`api-cases/${caseId}`, data));
      }
      if (action === "delete" && caseId) {
        await del(`api-cases/${caseId}`);
        return msgResult(`Case ${caseId} deleted.`);
      }
      if (action === "duplicate" && caseId) {
        return textResult(await post(`duplicate-api-case`, { id: caseId }));
      }
      return msgResult("Invalid parameters for action: " + action);
    },
  );

  server.tool(
    "get_api_statistics",
    "Get endpoint statistics (count by method, coverage) for a project.",
    {
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
    },
    async ({ projectId }) => {
      return textResult(await get(`projects/${getProjectId(projectId)}/endpoint-statistics`));
    },
  );

  server.tool(
    "manage_processors",
    "Get or update pre/post processors for an API endpoint or folder.",
    {
      target: z.enum(["api", "folder"]).describe("Target type"),
      targetId: z.number().describe("API ID or Folder ID"),
      action: z.enum(["get", "update"]).describe("Operation"),
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
      data: z.record(z.unknown()).optional().describe("Processors data (for update): preProcessors, postProcessors"),
    },
    async ({ target, targetId, action, projectId, data }) => {
      const pid = getProjectId(projectId);
      const basePath = target === "api"
        ? `projects/${pid}/http-apis/${targetId}`
        : `projects/${pid}/api-detail-folders/${targetId}`;
      if (action === "get") {
        return textResult(await get(basePath));
      }
      checkWritable();
      return textResult(await put(basePath, data));
    },
  );

  server.tool(
    "batch_api_operations",
    "Batch move or delete multiple API endpoints.",
    {
      action: z.enum(["move", "delete"]).describe("Batch operation"),
      apiIds: z.array(z.number()).describe("Array of API endpoint IDs"),
      targetFolderId: z.number().optional().describe("Target folder ID (for move)"),
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
    },
    async ({ action, apiIds, targetFolderId, projectId }) => {
      checkWritable();
      const pid = getProjectId(projectId);
      if (action === "move") {
        return textResult(await post(`projects/${pid}/http-apis/batch-move`, { apiIds, targetFolderId }));
      }
      if (action === "delete") {
        return textResult(await post(`projects/${pid}/http-apis/batch-delete`, { apiIds }));
      }
      return msgResult("Invalid action: " + action);
    },
  );
}
