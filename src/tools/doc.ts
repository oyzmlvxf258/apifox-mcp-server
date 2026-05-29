import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { get, post, put, del, textResult, msgResult } from "../client.js";
import { getProjectId, checkWritable } from "../config.js";

export function registerDocTools(server: McpServer): void {
  server.tool(
    "list_docs",
    "List all documents in the current project.",
    {
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
    },
    async ({ projectId }) => {
      return textResult(await get(`docs`, { projectId: getProjectId(projectId) }));
    },
  );

  server.tool(
    "manage_doc",
    "Create, get, update, delete, or duplicate a document.",
    {
      action: z.enum(["create", "get", "update", "delete", "duplicate"]).describe("Operation"),
      docId: z.number().optional().describe("Document ID (for get/update/delete/duplicate)"),
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
      data: z.record(z.unknown()).optional().describe("Document data: title, content"),
    },
    async ({ action, docId, projectId, data }) => {
      if (action === "get" && docId) {
        return textResult(await get(`doc/${docId}`));
      }
      checkWritable();
      const pid = getProjectId(projectId);
      if (action === "create") {
        return textResult(await post(`doc`, { ...data, projectId: pid }));
      }
      if (action === "update" && docId) {
        return textResult(await put(`doc/${docId}`, data));
      }
      if (action === "delete" && docId) {
        await del(`doc/${docId}`);
        return msgResult(`Document ${docId} deleted.`);
      }
      if (action === "duplicate" && docId) {
        return textResult(await post(`doc-duplicate`, { id: docId }));
      }
      return msgResult("Invalid parameters for action: " + action);
    },
  );

  server.tool(
    "manage_shared_doc",
    "List, create, get, update, or delete shared documentation portals.",
    {
      action: z.enum(["list", "create", "get", "update", "delete"]).describe("Operation"),
      sharedDocId: z.number().optional().describe("Shared doc ID (for get/update/delete)"),
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
      data: z.record(z.unknown()).optional().describe("Shared doc data"),
    },
    async ({ action, sharedDocId, projectId, data }) => {
      if (action === "list") {
        return textResult(await get(`shared-docs`, { projectId: getProjectId(projectId) }));
      }
      if (action === "get" && sharedDocId) {
        return textResult(await get(`shared-docs/${sharedDocId}`));
      }
      checkWritable();
      if (action === "create") {
        const pid = getProjectId(projectId);
        return textResult(await post(`shared-docs`, { ...data, projectId: pid }));
      }
      if (action === "update" && sharedDocId) {
        return textResult(await put(`shared-docs/${sharedDocId}`, data));
      }
      if (action === "delete" && sharedDocId) {
        await del(`shared-docs/${sharedDocId}`);
        return msgResult(`Shared doc ${sharedDocId} deleted.`);
      }
      return msgResult("Invalid parameters for action: " + action);
    },
  );

  server.tool(
    "list_request_history",
    "List request history for the current project.",
    {
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
      page: z.number().optional().describe("Page number"),
      pageSize: z.number().optional().describe("Page size"),
    },
    async ({ projectId, page, pageSize }) => {
      return textResult(await get(`projects/${getProjectId(projectId)}/request-histories`, { page: page ?? 1, pageSize: pageSize ?? 20 }));
    },
  );
}
