import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { post, textResult } from "../client.js";
import { getProjectId, checkWritable } from "../config.js";

export function registerImportExportTools(server: McpServer): void {
  server.tool(
    "import_data",
    "Import API data into a project from OpenAPI/Swagger/Postman/Apifox format.",
    {
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
      format: z.enum(["openapi", "swagger", "postman", "apifox"]).optional().describe("Import format (default: openapi)"),
      data: z.string().describe("The import data (JSON/YAML string)"),
      targetFolderId: z.number().optional().describe("Target folder ID for imported endpoints"),
    },
    async ({ projectId, format, data, targetFolderId }) => {
      checkWritable();
      const pid = getProjectId(projectId);
      const result = await post(`import-data`, {
        projectId: pid,
        importFormat: format ?? "openapi",
        data,
        options: targetFolderId ? { targetEndpointFolderId: targetFolderId } : undefined,
      });
      return textResult(result);
    },
  );

  server.tool(
    "export_data",
    "Export project data in various formats (openapi, html, markdown, postman).",
    {
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
      format: z.enum(["openapi", "html", "markdown", "postman"]).describe("Export format"),
      scope: z.enum(["all", "selected"]).optional().describe("Export scope (default: all)"),
      apiIds: z.array(z.number()).optional().describe("API IDs to export (when scope=selected)"),
    },
    async ({ projectId, format, scope, apiIds }) => {
      const pid = getProjectId(projectId);
      const body: Record<string, unknown> = { projectId: pid };
      if (scope === "selected" && apiIds) {
        body.selectedEndpointIds = apiIds;
      }
      const result = await post(`export/${format}`, body);
      if (typeof result === "string") {
        return { content: [{ type: "text" as const, text: result.length > 10000 ? result.substring(0, 10000) + "\n... (truncated)" : result }] };
      }
      const text = JSON.stringify(result, null, 2);
      return { content: [{ type: "text" as const, text: text.length > 10000 ? text.substring(0, 10000) + "\n... (truncated)" : text }] };
    },
  );
}
