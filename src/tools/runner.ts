import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { post, textResult } from "../client.js";
import { getProjectId } from "../config.js";

export function registerRunnerTools(server: McpServer): void {
  server.tool(
    "run_request",
    "Run/send an HTTP request through Apifox using a defined API endpoint. Uses the project's environment variables and pre/post processors.",
    {
      apiId: z.number().describe("API endpoint ID to run"),
      caseId: z.number().optional().describe("Specific test case ID to run (uses default case if omitted)"),
      environmentId: z.number().optional().describe("Environment ID to use"),
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
    },
    async ({ apiId, caseId, environmentId, projectId }) => {
      const pid = getProjectId(projectId);
      const body: Record<string, unknown> = { apiDetailId: apiId };
      if (caseId) body.caseId = caseId;
      if (environmentId) body.environmentId = environmentId;
      return textResult(await post(`projects/${pid}/run-request`, body));
    },
  );

  server.tool(
    "send_request",
    "Send a raw HTTP request (not tied to any API definition). Useful for quick testing.",
    {
      method: z.enum(["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"]).describe("HTTP method"),
      url: z.string().describe("Full request URL"),
      headers: z.record(z.string()).optional().describe("Request headers"),
      body: z.string().optional().describe("Request body (JSON string)"),
      contentType: z.string().optional().describe("Content-Type header value"),
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
    },
    async ({ method, url, headers, body, contentType, projectId }) => {
      const pid = getProjectId(projectId);
      const reqData: Record<string, unknown> = { method, url };
      if (headers) reqData.headers = headers;
      if (body) reqData.body = body;
      if (contentType) reqData.contentType = contentType;
      return textResult(await post(`projects/${pid}/send-request`, reqData));
    },
  );

  server.tool(
    "run_test_scenario",
    "Run an automated test scenario and get the results.",
    {
      scenarioId: z.number().describe("Test scenario ID to run"),
      environmentId: z.number().optional().describe("Environment ID to use"),
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
    },
    async ({ scenarioId, environmentId, projectId }) => {
      const pid = getProjectId(projectId);
      const body: Record<string, unknown> = { scenarioId };
      if (environmentId) body.environmentId = environmentId;
      return textResult(await post(`projects/${pid}/run-test-scenario`, body));
    },
  );
}
