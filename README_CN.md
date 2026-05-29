# Apifox MCP Server

[English](./README.md)

目前最全面的 [Apifox](https://apifox.com) MCP 服务器 — **66 个工具**，覆盖 API 全生命周期：设计、测试、Mock、文档、代码生成、智能搜索等。

Apifox 官方 Open API 仅暴露了 3 个基础导入导出端点，而本项目利用 Apifox 的内部 API，为 Claude、Cursor、Windsurf 等 AI 助手提供接近桌面端的完整功能。

## 功能概览

| 分类 | 工具数 | 说明 |
|------|--------|------|
| **API 管理** | 10 | 接口增删改查、文件夹、用例、批量操作、前后置脚本 |
| **智能搜索** | 5 | 中英文关键词映射、相关度评分、标签/文件夹筛选、批量获取、URL 解析 |
| **项目与团队** | 5 | 项目管理、团队、成员管理 |
| **数据模型** | 4 | 模型增删改查、文件夹、树形结构 |
| **环境变量** | 5 | 环境管理、全局/团队变量、公共参数 |
| **Mock 规则** | 2 | Mock 规则增删改查、启停 |
| **测试** | 4 | 测试套件、用例、步骤、场景 |
| **文档** | 4 | 文档管理、分享文档、请求历史 |
| **导入/导出** | 2 | 支持 OpenAPI、Swagger、Postman、Apifox 格式 |
| **Git 同步** | 5 | 分支、提交、文件树、迭代分支、安全方案 |
| **WebSocket** | 3 | WebSocket 接口增删改查 |
| **Socket.IO** | 3 | Socket.IO 接口增删改查 |
| **模块管理** | 3 | 模块增删改查（一个模块 = 一份 OAS 文件） |
| **运行请求** | 3 | 发送请求、运行测试场景 |
| **响应示例** | 2 | 接口响应示例管理 |
| **变更历史** | 2 | 查看接口变更记录 |
| **回收站** | 3 | 查看、恢复、清空已删除项 |
| **代码生成** | 1 | 支持 130+ 种语言和框架 |

## 快速开始

### 通过 npx 使用（推荐）

无需安装，直接配置 MCP 客户端：

```json
{
  "mcpServers": {
    "apifox": {
      "command": "npx",
      "args": ["-y", "apifox-mcp-server"],
      "env": {
        "APIFOX_ACCESS_TOKEN": "你的访问令牌",
        "APIFOX_PROJECT_ID": "你的项目ID"
      }
    }
  }
}
```

### 全局安装

```bash
npm install -g apifox-mcp-server
```

然后配置：

```json
{
  "mcpServers": {
    "apifox": {
      "command": "apifox-mcp-server",
      "env": {
        "APIFOX_ACCESS_TOKEN": "你的访问令牌",
        "APIFOX_PROJECT_ID": "你的项目ID"
      }
    }
  }
}
```

### 从源码运行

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
        "APIFOX_ACCESS_TOKEN": "你的访问令牌",
        "APIFOX_PROJECT_ID": "你的项目ID"
      }
    }
  }
}
```

## 配置说明

### 环境变量

| 变量 | 必填 | 默认值 | 说明 |
|------|------|--------|------|
| `APIFOX_ACCESS_TOKEN` | 是 | — | Apifox API 访问令牌 |
| `APIFOX_PROJECT_ID` | 否 | — | 默认项目 ID（也可通过 `set_project` 工具设置） |
| `APIFOX_BASE_URL` | 否 | `https://api.apifox.com` | API 地址（私有化部署时使用） |
| `APIFOX_READONLY` | 否 | `false` | 设为 `true` 禁用所有写操作 |

### 获取访问令牌

1. 打开 Apifox 桌面端或网页版
2. 点击头像 → **账号设置** → **API 访问令牌**
3. 创建新令牌并复制

### 获取项目 ID

1. 打开 Apifox 中的项目
2. 进入 **项目设置** → **基本设置**
3. 复制项目 ID

## 工具列表

### API 管理

| 工具 | 说明 |
|------|------|
| `list_apis` | 列出 HTTP 接口，支持搜索和分页 |
| `get_api` | 获取单个接口的完整详情 |
| `get_api_tree` | 获取接口树形结构（文件夹 + 接口） |
| `manage_api` | 创建、更新、复制、删除接口 |
| `manage_api_folder` | 接口文件夹增删改查 |
| `list_api_cases` | 列出接口的测试用例 |
| `manage_api_case` | 接口用例增删改查 |
| `get_api_statistics` | 获取接口统计信息 |
| `manage_processors` | 获取或更新前后置脚本 |
| `batch_api_operations` | 批量移动或删除接口 |

### 智能搜索

| 工具 | 说明 |
|------|------|
| `smart_search_api` | 自然语言搜索接口，支持中英文关键词映射和相关度评分 |
| `batch_get_apis` | 批量获取多个接口的完整详情 |
| `list_api_by_tag` | 按标签筛选接口 |
| `list_api_by_folder` | 按文件夹 ID 或名称筛选接口（支持模糊匹配） |
| `parse_apifox_url` | 解析 Apifox 协作链接，提取项目 ID 和接口 ID |

### 项目与团队

| 工具 | 说明 |
|------|------|
| `set_project` | 设置当前工作项目 |
| `list_projects` | 列出可访问的项目 |
| `get_project` | 获取项目详情 |
| `list_teams` | 列出团队 |
| `manage_team_members` | 列出、邀请或移除团队成员 |

### 数据模型

| 工具 | 说明 |
|------|------|
| `list_schemas` | 列出数据模型 |
| `get_schema_tree` | 获取模型树形结构 |
| `manage_schema` | 数据模型增删改查 + 复制 |
| `manage_schema_folder` | 模型文件夹增删改查 |

### 环境与变量

| 工具 | 说明 |
|------|------|
| `list_environments` | 列出所有环境 |
| `manage_environment` | 环境增删改查 + 复制 |
| `manage_global_variables` | 获取或更新全局变量 |
| `manage_common_parameters` | 公共请求参数增删改查 |
| `get_team_variables` | 获取团队级变量 |

### Mock 规则

| 工具 | 说明 |
|------|------|
| `list_mocks` | 列出 Mock 规则 |
| `manage_mock` | Mock 规则增删改查、复制、启停 |

### 测试

| 工具 | 说明 |
|------|------|
| `get_test_suite_tree` | 获取测试套件树形结构 |
| `manage_test_case` | 测试用例增删改查 |
| `manage_test_steps` | 获取或更新测试步骤 |
| `manage_test_scenario` | 列出或批量管理测试场景 |

### 文档

| 工具 | 说明 |
|------|------|
| `list_docs` | 列出所有文档 |
| `manage_doc` | 文档增删改查 + 复制 |
| `manage_shared_doc` | 管理分享文档站点 |
| `list_request_history` | 列出请求历史 |

### 导入/导出

| 工具 | 说明 |
|------|------|
| `import_data` | 从 OpenAPI/Swagger/Postman/Apifox 格式导入 |
| `export_data` | 导出为 OpenAPI/HTML/Markdown/Postman 格式 |

### Git 同步与分支

| 工具 | 说明 |
|------|------|
| `get_git_sync_config` | 获取 Git 同步配置 |
| `manage_git_sync` | 分支、提交、文件树、强制同步 |
| `list_sprint_branches` | 列出迭代分支 |
| `manage_sprint_branch` | 迭代分支增删改查 + 合并 |
| `manage_security_scheme` | 安全方案增删改查（OAuth2、API Key 等） |

### WebSocket 接口

| 工具 | 说明 |
|------|------|
| `list_websocket_apis` | 列出 WebSocket 接口 |
| `get_websocket_api` | 获取 WebSocket 接口详情 |
| `manage_websocket_api` | WebSocket 接口增删改查 + 复制 |

### Socket.IO 接口

| 工具 | 说明 |
|------|------|
| `list_socketio_apis` | 列出 Socket.IO 接口 |
| `get_socketio_api` | 获取 Socket.IO 接口详情 |
| `manage_socketio_api` | Socket.IO 接口增删改查 + 复制 |

### 模块管理

| 工具 | 说明 |
|------|------|
| `list_modules` | 列出项目中的所有模块 |
| `get_module` | 获取模块详情 |
| `manage_module` | 模块增删改查 |

### 运行请求

| 工具 | 说明 |
|------|------|
| `run_request` | 通过 Apifox 运行 API 请求 |
| `send_request` | 发送原始 HTTP 请求 |
| `run_test_scenario` | 运行自动化测试场景 |

### 响应示例

| 工具 | 说明 |
|------|------|
| `list_responses` | 列出接口的响应示例 |
| `manage_response` | 响应示例增删改查 |

### 变更历史

| 工具 | 说明 |
|------|------|
| `list_api_changes` | 查看接口变更历史 |
| `get_change_detail` | 获取变更详情 |

### 回收站

| 工具 | 说明 |
|------|------|
| `list_trash` | 列出回收站中的项目 |
| `restore_from_trash` | 恢复已删除的项目 |
| `empty_trash` | 永久清空回收站 |

### 代码生成

| 工具 | 说明 |
|------|------|
| `generate_code` | 生成客户端/服务端代码，支持 130+ 种语言 |

## 私有化部署

私有化部署的 Apifox 用户，设置 `APIFOX_BASE_URL` 环境变量：

```json
{
  "env": {
    "APIFOX_BASE_URL": "https://your-apifox-server.com"
  }
}
```

## 只读模式

设置 `APIFOX_READONLY=true` 禁用所有写操作，适合共享环境防止误操作：

```json
{
  "env": {
    "APIFOX_READONLY": "true"
  }
}
```

## 与其他方案对比

| 功能 | 本项目 | 官方 Apifox MCP | Apifox MCP Pro | apifox-filter-mcp |
|------|--------|----------------|----------------|-------------------|
| 工具数量 | **66** | ~3 | 9 | 9 |
| 接口增删改查 | 支持 | 不支持 | 不支持 | 不支持 |
| 智能搜索 | 支持 | 不支持 | 不支持 | 支持 |
| WebSocket/Socket.IO | 支持 | 不支持 | 不支持 | 不支持 |
| Mock/测试/模型 | 支持 | 不支持 | 不支持 | 不支持 |
| 代码生成 | 支持 | 不支持 | 不支持 | 不支持 |
| 写操作 | 支持 | 不支持 | 不支持 | 不支持 |

## 兼容性说明

本 MCP 服务器使用 Apifox 的内部 API，超出了官方 Open API 的文档范围。大部分工具（接口增删改查、数据模型、环境、Mock、测试、文档、导入导出、Git 同步）已经过测试且稳定。部分较新的工具（运行请求、变更历史、回收站、代码生成）使用基于 RESTful 模式推断的端点 — 如果某个端点返回 404，说明该功能暂时不可通过 API 使用。

## 许可证

MIT
