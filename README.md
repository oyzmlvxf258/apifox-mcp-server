# Apifox MCP Server

[中文文档](./README_CN.md)

The most comprehensive MCP (Model Context Protocol) server for [Apifox](https://apifox.com) — **66 tools** covering the full API lifecycle: design, testing, mocking, documentation, code generation, smart search, and more.

While Apifox's official Open API only exposes 3 basic import/export endpoints, this MCP server leverages Apifox's internal APIs to provide desktop-client-level functionality to AI assistants like Claude, Cursor, and Windsurf.

## Features

| Category | Tools | Description |
|----------|-------|-------------|
| **API Management** | 10 | CRUD endpoints, folders, cases, batch operations, pre/post processors |
| **Smart Search** | 5 | Natural language search with CN/EN mapping, tag/folder filtering, batch get, URL parsing |
| **Project & Team** | 5 | Projects, teams, member management |
| **Data Schemas** | 4 | Models, schema folders, tree view |
| **Environments** | 5 | Environments, global/team variables, common parameters |
| **Mock Rules** | 2 | Create, toggle, manage mock responses |
| **Testing** | 4 | Test suites, cases, steps, scenarios |
| **Documents** | 4 | Docs, shared portals, request history |
| **Import/Export** | 2 | OpenAPI, Swagger, Postman, Apifox formats |
| **Git Sync** | 5 | Branches, commits, file tree, sprint branches, security schemes |
| **WebSocket** | 3 | WebSocket API endpoint CRUD |
| **Socket.IO** | 3 | Socket.IO API endpoint CRUD |
| **Modules** | 3 | Module management (one module = one OAS file) |
| **Runner** | 3 | Send requests, run test scenarios |
| **Response Examples** | 2 | Manage API response examples |
| **Change History** | 2 | View API change logs |
| **Recycle Bin** | 3 | List, restore, empty trash |
| **Code Generation** | 1 | Generate code in 130+ languages |

## Quick Start

### Install via npx (recommended)

No installation needed — just configure your MCP client:

```json
{
  "mcpServers": {
    "apifox": {
      "command": "npx",
      "args": ["-y", "apifox-mcp-server"],
      "env": {
        "APIFOX_ACCESS_TOKEN": "your-token-here",
        "APIFOX_PROJECT_ID": "your-project-id"
      }
    }
  }
}
```

### Install globally

```bash
npm install -g apifox-mcp-server
```

Then configure:

```json
{
  "mcpServers": {
    "apifox": {
      "command": "apifox-mcp-server",
      "env": {
        "APIFOX_ACCESS_TOKEN": "your-token-here",
        "APIFOX_PROJECT_ID": "your-project-id"
      }
    }
  }
}
```

### Run from source

```bash
git clone https://github.com/oyzmlvxf258/apifox-mcp-server.git
cd apifox-mcp-server
npm install
npm run build
```

```json
{
  "mcpServers": {
    "apifox": {
      "command": "node",
      "args": ["/path/to/apifox-mcp-server/dist/index.js"],
      "env": {
        "APIFOX_ACCESS_TOKEN": "your-token-here",
        "APIFOX_PROJECT_ID": "your-project-id"
      }
    }
  }
}
```

## Configuration

### Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `APIFOX_ACCESS_TOKEN` | Yes | — | Your Apifox API access token |
| `APIFOX_PROJECT_ID` | No | — | Default project ID (can also be set via `set_project` tool) |
| `APIFOX_BASE_URL` | No | `https://api.apifox.com` | API base URL (for private deployments) |
| `APIFOX_READONLY` | No | `false` | Set to `true` to disable all write operations |

### Getting Your Access Token

1. Open Apifox desktop or web app
2. Click your avatar → **Account Settings** → **API Access Token**
3. Create a new token and copy it

### Getting Your Project ID

1. Open your project in Apifox
2. Go to **Project Settings** → **Basic Settings**
3. Copy the Project ID

## Tool Reference

### API Management

| Tool | Description |
|------|-------------|
| `list_apis` | List HTTP API endpoints with search and pagination |
| `get_api` | Get full details of a single API endpoint |
| `get_api_tree` | Get API tree structure (folders + endpoints) |
| `manage_api` | Create, update, duplicate, or delete an API endpoint |
| `manage_api_folder` | CRUD operations on API folders |
| `list_api_cases` | List test cases for an API endpoint |
| `manage_api_case` | CRUD operations on API endpoint cases |
| `get_api_statistics` | Get endpoint statistics (count by method, coverage) |
| `manage_processors` | Get or update pre/post processors |
| `batch_api_operations` | Batch move or delete multiple APIs |

### Smart Search & Utilities

| Tool | Description |
|------|-------------|
| `smart_search_api` | Natural language search with Chinese-English keyword mapping and relevance scoring |
| `batch_get_apis` | Batch get full details of multiple APIs in one call |
| `list_api_by_tag` | Filter APIs by tag name |
| `list_api_by_folder` | Filter APIs by folder ID or folder name (fuzzy match) |
| `parse_apifox_url` | Parse Apifox collaboration URLs to extract project/API IDs |

### Project & Team

| Tool | Description |
|------|-------------|
| `set_project` | Set the current working project |
| `list_projects` | List accessible projects |
| `get_project` | Get project details |
| `list_teams` | List teams |
| `manage_team_members` | List, invite, or remove team members |

### Data Schemas

| Tool | Description |
|------|-------------|
| `list_schemas` | List data schemas (models) |
| `get_schema_tree` | Get schema tree structure |
| `manage_schema` | CRUD + duplicate data schemas |
| `manage_schema_folder` | CRUD schema folders |

### Environments & Variables

| Tool | Description |
|------|-------------|
| `list_environments` | List all environments |
| `manage_environment` | CRUD + duplicate environments |
| `manage_global_variables` | Get or update global variables |
| `manage_common_parameters` | CRUD common request parameters |
| `get_team_variables` | Get team-level variables |

### Mock Rules

| Tool | Description |
|------|-------------|
| `list_mocks` | List mock rules |
| `manage_mock` | Create, update, delete, duplicate, or toggle mocks |

### Testing

| Tool | Description |
|------|-------------|
| `get_test_suite_tree` | Get test suite tree structure |
| `manage_test_case` | CRUD test cases |
| `manage_test_steps` | Get or update test steps |
| `manage_test_scenario` | List or bulk manage test scenarios |

### Documents

| Tool | Description |
|------|-------------|
| `list_docs` | List all documents |
| `manage_doc` | CRUD + duplicate documents |
| `manage_shared_doc` | Manage shared documentation portals |
| `list_request_history` | List request history |

### Import/Export

| Tool | Description |
|------|-------------|
| `import_data` | Import from OpenAPI/Swagger/Postman/Apifox |
| `export_data` | Export to OpenAPI/HTML/Markdown/Postman |

### Git Sync & Branching

| Tool | Description |
|------|-------------|
| `get_git_sync_config` | Get Git sync configuration |
| `manage_git_sync` | Branches, commits, file tree, force sync |
| `list_sprint_branches` | List sprint branches |
| `manage_sprint_branch` | CRUD + merge sprint branches |
| `manage_security_scheme` | CRUD security schemes (OAuth2, API Key, etc.) |

### WebSocket APIs

| Tool | Description |
|------|-------------|
| `list_websocket_apis` | List WebSocket API endpoints |
| `get_websocket_api` | Get WebSocket API details |
| `manage_websocket_api` | Create, update, delete, or duplicate WebSocket APIs |

### Socket.IO APIs

| Tool | Description |
|------|-------------|
| `list_socketio_apis` | List Socket.IO API endpoints |
| `get_socketio_api` | Get Socket.IO API details |
| `manage_socketio_api` | Create, update, delete, or duplicate Socket.IO APIs |

### Modules

| Tool | Description |
|------|-------------|
| `list_modules` | List all modules in the project |
| `get_module` | Get module details |
| `manage_module` | Create, update, or delete a module |

### Runner

| Tool | Description |
|------|-------------|
| `run_request` | Run an API request through Apifox |
| `send_request` | Send a raw HTTP request |
| `run_test_scenario` | Run an automated test scenario |

### Response Examples

| Tool | Description |
|------|-------------|
| `list_responses` | List response examples for an API |
| `manage_response` | CRUD response examples |

### Change History

| Tool | Description |
|------|-------------|
| `list_api_changes` | List change history |
| `get_change_detail` | Get change details |

### Recycle Bin

| Tool | Description |
|------|-------------|
| `list_trash` | List items in recycle bin |
| `restore_from_trash` | Restore a deleted item |
| `empty_trash` | Permanently empty the recycle bin |

### Code Generation

| Tool | Description |
|------|-------------|
| `generate_code` | Generate client/server code in 130+ languages |

## Private Deployment

For Apifox private deployments, set the `APIFOX_BASE_URL` environment variable:

```json
{
  "env": {
    "APIFOX_BASE_URL": "https://your-apifox-server.com"
  }
}
```

## Read-Only Mode

Set `APIFOX_READONLY=true` to disable all write operations. Useful for shared environments where you want to prevent accidental modifications:

```json
{
  "env": {
    "APIFOX_READONLY": "true"
  }
}
```

## Comparison with Alternatives

| Feature | This Project | Official Apifox MCP | Apifox MCP Pro | apifox-filter-mcp |
|---------|-------------|--------------------|----|-----|
| Total Tools | **66** | ~3 | 9 | 9 |
| API CRUD | Yes | No | No | No |
| Smart Search | Yes | No | No | Yes |
| WebSocket/Socket.IO | Yes | No | No | No |
| Mock/Test/Schema | Yes | No | No | No |
| Code Generation | Yes | No | No | No |
| Write Operations | Yes | No | No | No |

## Compatibility Note

This MCP server uses Apifox's internal APIs, which go beyond the officially documented Open API. Most tools (API CRUD, schemas, environments, mocks, tests, docs, import/export, Git sync) are well-tested and stable. Some newer tools (runner, change history, recycle bin, code generation) use endpoints inferred from Apifox's RESTful patterns — if an endpoint returns a 404, it means that particular feature isn't available via the API yet.

## License

MIT
