import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { get, post, del, textResult, msgResult } from "../client.js";
import { getProjectId, setCurrentProject, checkWritable } from "../config.js";

export function registerProjectTools(server: McpServer): void {
  server.tool(
    "set_project",
    "Set the current working project. Subsequent tools default to this project.",
    { projectId: z.number().describe("Apifox project ID") },
    async ({ projectId }) => {
      const project = await get<any>(`projects/${projectId}`);
      setCurrentProject(projectId);
      const name = project?.name ?? projectId;
      return msgResult(`Current project set to: ${name} (ID: ${projectId})`);
    },
  );

  server.tool(
    "list_projects",
    "List all projects accessible to the current user, optionally filtered by team.",
    {
      teamId: z.number().optional().describe("Filter by team ID"),
    },
    async ({ teamId }) => {
      const path = teamId ? `teams/${teamId}/projects` : "user-projects";
      return textResult(await get(path));
    },
  );

  server.tool(
    "get_project",
    "Get details of a specific project including settings.",
    {
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
    },
    async ({ projectId }) => {
      return textResult(await get(`projects/${getProjectId(projectId)}`));
    },
  );

  server.tool(
    "list_teams",
    "List all teams the current user belongs to.",
    {},
    async () => {
      return textResult(await get("user-teams"));
    },
  );

  server.tool(
    "manage_team_members",
    "List, invite, or remove team members.",
    {
      action: z.enum(["list", "invite", "remove"]).describe("Operation to perform"),
      teamId: z.number().describe("Team ID"),
      memberId: z.number().optional().describe("Member ID (for remove)"),
      email: z.string().optional().describe("Email (for invite)"),
      role: z.string().optional().describe("Role (for invite)"),
    },
    async ({ action, teamId, memberId, email, role }) => {
      if (action === "list") {
        return textResult(await get(`teams/${teamId}/members`));
      }
      checkWritable();
      if (action === "invite") {
        return textResult(await post(`team-members`, { teamId, email, role }));
      }
      if (action === "remove" && memberId) {
        await del(`team-members/${memberId}`);
        return msgResult(`Member ${memberId} removed.`);
      }
      return msgResult("Invalid parameters for action: " + action);
    },
  );
}
