#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { getConfig } from "./config.js";
import { registerProjectTools } from "./tools/project.js";
import { registerApiTools } from "./tools/api.js";
import { registerSchemaTools } from "./tools/schema.js";
import { registerEnvironmentTools } from "./tools/environment.js";
import { registerMockTools } from "./tools/mock.js";
import { registerTestTools } from "./tools/test.js";
import { registerDocTools } from "./tools/doc.js";
import { registerImportExportTools } from "./tools/import-export.js";
import { registerGitSyncTools } from "./tools/git-sync.js";
import { registerWebSocketTools } from "./tools/websocket.js";
import { registerRunnerTools } from "./tools/runner.js";
import { registerResponseTools } from "./tools/response.js";
import { registerHistoryTools } from "./tools/history.js";
import { registerTrashTools } from "./tools/trash.js";
import { registerCodegenTools } from "./tools/codegen.js";
import { registerSearchTools } from "./tools/search.js";
import { registerSocketIOTools } from "./tools/socketio.js";
import { registerModuleTools } from "./tools/module.js";

async function main() {
  const config = getConfig();

  const server = new McpServer({
    name: "apifox",
    version: "2.0.0",
    description: `Apifox API Platform — ${config.baseUrl} (${config.readonly ? "readonly" : "read-write"})`,
  });

  registerProjectTools(server);
  registerApiTools(server);
  registerSchemaTools(server);
  registerEnvironmentTools(server);
  registerMockTools(server);
  registerTestTools(server);
  registerDocTools(server);
  registerImportExportTools(server);
  registerGitSyncTools(server);
  registerWebSocketTools(server);
  registerRunnerTools(server);
  registerResponseTools(server);
  registerHistoryTools(server);
  registerTrashTools(server);
  registerCodegenTools(server);
  registerSearchTools(server);
  registerSocketIOTools(server);
  registerModuleTools(server);

  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("Apifox MCP Server failed to start:", err.message);
  process.exit(1);
});
