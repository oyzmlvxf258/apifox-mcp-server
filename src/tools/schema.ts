import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { get, post, put, del, textResult, msgResult } from "../client.js";
import { getProjectId, checkWritable } from "../config.js";

export function registerSchemaTools(server: McpServer): void {
  server.tool(
    "list_schemas",
    "List data schemas (models) in the current project.",
    {
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
    },
    async ({ projectId }) => {
      return textResult(await get(`projects/${getProjectId(projectId)}/data-schemas`));
    },
  );

  server.tool(
    "get_schema_tree",
    "Get the full schema tree structure (folders and models) for a project.",
    {
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
    },
    async ({ projectId }) => {
      const id = getProjectId(projectId);
      return textResult(await get(`schemas-tree-list`, { projectId: id }));
    },
  );

  server.tool(
    "manage_schema",
    "Create, get, update, delete, or duplicate a data schema.",
    {
      action: z.enum(["create", "get", "update", "delete", "duplicate"]).describe("Operation"),
      schemaId: z.number().optional().describe("Schema ID (for get/update/delete/duplicate)"),
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
      data: z.record(z.unknown()).optional().describe("Schema data: name, jsonSchema, folderId, description"),
    },
    async ({ action, schemaId, projectId, data }) => {
      if (action === "get" && schemaId) {
        return textResult(await get(`api-schemas/${schemaId}`));
      }
      checkWritable();
      const pid = getProjectId(projectId);
      if (action === "create") {
        return textResult(await post(`api-schemas`, { ...data, projectId: pid }));
      }
      if (action === "update" && schemaId) {
        return textResult(await put(`api-schemas/${schemaId}`, data));
      }
      if (action === "delete" && schemaId) {
        await del(`api-schemas/${schemaId}`);
        return msgResult(`Schema ${schemaId} deleted.`);
      }
      if (action === "duplicate" && schemaId) {
        return textResult(await post(`duplicate-api-schema`, { id: schemaId }));
      }
      return msgResult("Invalid parameters for action: " + action);
    },
  );

  server.tool(
    "manage_schema_folder",
    "Create, get, update, delete, or list schema folders.",
    {
      action: z.enum(["list", "create", "get", "update", "delete"]).describe("Operation"),
      folderId: z.number().optional().describe("Folder ID (for get/update/delete)"),
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
      name: z.string().optional().describe("Folder name (for create/update)"),
      parentId: z.number().optional().describe("Parent folder ID (for create)"),
    },
    async ({ action, folderId, projectId, name, parentId }) => {
      if (action === "get" && folderId) {
        return textResult(await get(`api-schema-folders/${folderId}`));
      }
      if (action === "list") {
        const pid = getProjectId(projectId);
        return textResult(await get(`api-schema-folders`, { projectId: pid }));
      }
      checkWritable();
      if (action === "create") {
        const pid = getProjectId(projectId);
        return textResult(await post(`api-schema-folders`, { name, parentId: parentId ?? 0, projectId: pid }));
      }
      if (action === "update" && folderId) {
        return textResult(await put(`api-schema-folders/${folderId}`, { name }));
      }
      if (action === "delete" && folderId) {
        await del(`api-schema-folders/${folderId}`);
        return msgResult(`Schema folder ${folderId} deleted.`);
      }
      return msgResult("Invalid parameters for action: " + action);
    },
  );
}
