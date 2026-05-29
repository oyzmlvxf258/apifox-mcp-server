import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { get, post, put, del, textResult, msgResult } from "../client.js";
import { getProjectId, checkWritable } from "../config.js";

export function registerTestTools(server: McpServer): void {
  server.tool(
    "get_test_suite_tree",
    "Get the test suite tree structure for a project.",
    {
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
    },
    async ({ projectId }) => {
      return textResult(await get(`projects/${getProjectId(projectId)}/api-test/test-suite-tree-list`));
    },
  );

  server.tool(
    "manage_test_case",
    "Create, get, update, or delete an automated test case.",
    {
      action: z.enum(["create", "get", "update", "delete"]).describe("Operation"),
      caseId: z.number().optional().describe("Test case ID (for get/update/delete)"),
      data: z.record(z.unknown()).optional().describe("Test case data: name, steps, etc."),
    },
    async ({ action, caseId, data }) => {
      if (action === "get" && caseId) {
        return textResult(await get(`api-test/cases/${caseId}`));
      }
      checkWritable();
      if (action === "create") {
        return textResult(await post(`api-test/cases`, data));
      }
      if (action === "update" && caseId) {
        return textResult(await put(`api-test/cases/${caseId}`, data));
      }
      if (action === "delete" && caseId) {
        await del(`api-test/cases/${caseId}`);
        return msgResult(`Test case ${caseId} deleted.`);
      }
      return msgResult("Invalid parameters for action: " + action);
    },
  );

  server.tool(
    "manage_test_steps",
    "Get or update test steps for a test case.",
    {
      action: z.enum(["get", "update"]).describe("Operation"),
      caseId: z.number().describe("Test case ID"),
      steps: z.array(z.record(z.unknown())).optional().describe("Test steps data (for update)"),
    },
    async ({ action, caseId, steps }) => {
      if (action === "get") {
        return textResult(await get(`api-test/cases/${caseId}/steps`));
      }
      checkWritable();
      return textResult(await put(`api-test/cases/${caseId}/steps`, steps));
    },
  );

  server.tool(
    "manage_test_scenario",
    "List test scenarios or bulk create/update scenarios for a project.",
    {
      action: z.enum(["list", "bulk"]).describe("Operation"),
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
      scenarios: z.array(z.record(z.unknown())).optional().describe("Scenarios data (for bulk create/update)"),
    },
    async ({ action, projectId, scenarios }) => {
      const pid = getProjectId(projectId);
      if (action === "list") {
        return textResult(await get(`projects/${pid}/test-scenario/tree-list`));
      }
      checkWritable();
      return textResult(await post(`projects/${pid}/test-scenarios/bulk`, scenarios));
    },
  );
}
