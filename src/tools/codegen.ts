import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { post, textResult } from "../client.js";
import { getProjectId } from "../config.js";

export function registerCodegenTools(server: McpServer): void {
  server.tool(
    "generate_code",
    "Generate client/server code from an API endpoint definition. Supports 130+ languages and frameworks.",
    {
      apiId: z.number().describe("API endpoint ID"),
      codeType: z.enum(["client", "server"]).optional().describe("Code type to generate (default: client)"),
      language: z.string().describe("Target language: typescript, java, kotlin, go, swift, dart, python, csharp, rust, cpp, etc."),
      framework: z.string().optional().describe("Target framework (e.g., axios, fetch, okhttp, retrofit, gin, spring, etc.)"),
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
    },
    async ({ apiId, codeType, language, framework, projectId }) => {
      const pid = getProjectId(projectId);
      const body: Record<string, unknown> = {
        apiDetailId: apiId,
        codeType: codeType ?? "client",
        language,
      };
      if (framework) body.framework = framework;
      return textResult(await post(`projects/${pid}/code-gen`, body));
    },
  );
}
