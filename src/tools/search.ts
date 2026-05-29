import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { get, textResult, msgResult } from "../client.js";
import { getProjectId, setCurrentProject } from "../config.js";

const KEYWORD_MAP: Record<string, string[]> = {
  "用户": ["user", "account", "profile", "member"],
  "登录": ["login", "signin", "auth", "sign-in"],
  "注册": ["register", "signup", "sign-up"],
  "支付": ["pay", "payment", "charge", "billing", "order"],
  "充值": ["recharge", "topup", "top-up", "deposit"],
  "提现": ["withdraw", "cashout", "cash-out", "payout"],
  "直播": ["live", "stream", "broadcast", "room"],
  "礼物": ["gift", "present", "reward"],
  "消息": ["message", "msg", "chat", "notification"],
  "搜索": ["search", "query", "find"],
  "首页": ["home", "index", "main", "feed"],
  "推荐": ["recommend", "suggestion", "discover"],
  "关注": ["follow", "subscribe", "attention"],
  "粉丝": ["fan", "follower", "subscriber"],
  "评论": ["comment", "reply", "review"],
  "举报": ["report", "abuse", "complaint"],
  "封禁": ["ban", "block", "forbidden", "blacklist"],
  "公会": ["guild", "union", "agency", "family"],
  "活动": ["activity", "event", "campaign", "promotion"],
  "任务": ["task", "mission", "quest", "challenge"],
  "排行": ["rank", "leaderboard", "top", "ranking"],
  "钱包": ["wallet", "balance", "coin", "diamond"],
  "设置": ["setting", "config", "preference"],
  "通知": ["notify", "notification", "push", "alert"],
  "上传": ["upload", "file", "image", "media"],
  "分享": ["share", "invite", "referral"],
  "游戏": ["game", "play", "match"],
  "管理": ["admin", "manage", "backend", "dashboard"],
  "审核": ["audit", "review", "moderate", "verify"],
  "统计": ["statistic", "stats", "analytics", "report"],
  "导出": ["export", "download"],
  "导入": ["import", "upload"],
  "配置": ["config", "configuration", "setting"],
  "版本": ["version", "release", "update"],
  "标签": ["tag", "label", "category"],
  "删除": ["delete", "remove", "destroy"],
  "创建": ["create", "add", "new", "insert"],
  "修改": ["update", "edit", "modify", "patch"],
  "查询": ["query", "get", "list", "fetch", "retrieve"],
};

function expandKeywords(input: string): string[] {
  const words = input.toLowerCase().split(/[\s,;，；、]+/).filter(Boolean);
  const expanded = new Set(words);
  for (const w of words) {
    if (KEYWORD_MAP[w]) {
      for (const mapped of KEYWORD_MAP[w]) expanded.add(mapped);
    }
    for (const [cn, ens] of Object.entries(KEYWORD_MAP)) {
      if (ens.includes(w)) expanded.add(cn);
    }
  }
  return [...expanded];
}

function scoreMatch(api: any, keywords: string[]): number {
  let score = 0;
  const path = (api.path ?? "").toLowerCase();
  const name = (api.name ?? "").toLowerCase();
  const tags = ((api.tags ?? []) as string[]).map((t: string) => t.toLowerCase());
  const desc = (api.description ?? "").toLowerCase();

  for (const kw of keywords) {
    if (path.includes(kw)) score += 15;
    if (name.includes(kw)) score += 10;
    if (tags.some((t: string) => t.includes(kw))) score += 5;
    if (desc.includes(kw)) score += 3;
  }
  return score;
}

export function registerSearchTools(server: McpServer): void {
  server.tool(
    "smart_search_api",
    "Smart search for API endpoints using natural language. Supports Chinese-English keyword mapping and relevance scoring. This is the preferred search tool for AI assistants.",
    {
      query: z.string().describe("Natural language search query (Chinese or English)"),
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
      limit: z.number().optional().describe("Max results to return (default 20)"),
    },
    async ({ query, projectId, limit }) => {
      const pid = getProjectId(projectId);
      const allApis = await get<any[]>(`projects/${pid}/http-apis`);
      if (!Array.isArray(allApis)) return textResult(allApis);

      const keywords = expandKeywords(query);
      const scored = allApis
        .map((a: any) => ({
          id: a.id,
          name: a.name,
          method: a.method,
          path: a.path,
          status: a.status,
          tags: a.tags,
          folderId: a.folderId,
          score: scoreMatch(a, keywords),
        }))
        .filter((a) => a.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, limit ?? 20);

      return textResult({
        query,
        expandedKeywords: keywords,
        total: scored.length,
        items: scored,
      });
    },
  );

  server.tool(
    "batch_get_apis",
    "Batch get full details of multiple API endpoints by their IDs. More efficient than calling get_api multiple times.",
    {
      apiIds: z.array(z.number()).describe("Array of API endpoint IDs to retrieve"),
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
    },
    async ({ apiIds, projectId }) => {
      const pid = getProjectId(projectId);
      const results = await Promise.all(
        apiIds.map(async (apiId) => {
          try {
            return await get(`projects/${pid}/http-apis/${apiId}`);
          } catch (e: any) {
            return { id: apiId, error: e.message };
          }
        }),
      );
      return textResult(results);
    },
  );

  server.tool(
    "list_api_by_tag",
    "List API endpoints filtered by tag name.",
    {
      tag: z.string().describe("Tag name to filter by"),
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
    },
    async ({ tag, projectId }) => {
      const pid = getProjectId(projectId);
      const allApis = await get<any[]>(`projects/${pid}/http-apis`);
      if (!Array.isArray(allApis)) return textResult(allApis);

      const tagLower = tag.toLowerCase();
      const filtered = allApis
        .filter((a: any) =>
          ((a.tags ?? []) as string[]).some((t: string) => t.toLowerCase().includes(tagLower)),
        )
        .map((a: any) => ({
          id: a.id,
          name: a.name,
          method: a.method,
          path: a.path,
          status: a.status,
          tags: a.tags,
          folderId: a.folderId,
        }));

      return textResult({ tag, total: filtered.length, items: filtered });
    },
  );

  server.tool(
    "list_api_by_folder",
    "List API endpoints in a specific folder (by folder ID or folder name).",
    {
      folderId: z.number().optional().describe("Folder ID"),
      folderName: z.string().optional().describe("Folder name (fuzzy match, used when folderId is not provided)"),
      projectId: z.number().optional().describe("Project ID (defaults to current)"),
    },
    async ({ folderId, folderName, projectId }) => {
      const pid = getProjectId(projectId);

      let targetFolderIds: number[] = [];
      if (folderId) {
        targetFolderIds = [folderId];
      } else if (folderName) {
        const folders = await get<any[]>(`projects/${pid}/api-detail-folders`);
        if (Array.isArray(folders)) {
          const nameLower = folderName.toLowerCase();
          targetFolderIds = folders
            .filter((f: any) => (f.name ?? "").toLowerCase().includes(nameLower))
            .map((f: any) => f.id);
        }
      }

      if (targetFolderIds.length === 0) {
        return msgResult("No matching folder found.");
      }

      const allApis = await get<any[]>(`projects/${pid}/http-apis`);
      if (!Array.isArray(allApis)) return textResult(allApis);

      const filtered = allApis
        .filter((a: any) => targetFolderIds.includes(a.folderId))
        .map((a: any) => ({
          id: a.id,
          name: a.name,
          method: a.method,
          path: a.path,
          status: a.status,
          tags: a.tags,
          folderId: a.folderId,
        }));

      return textResult({ folderIds: targetFolderIds, total: filtered.length, items: filtered });
    },
  );

  server.tool(
    "parse_apifox_url",
    "Parse an Apifox collaboration URL to extract project ID and API ID. Optionally sets the extracted project as current.",
    {
      url: z.string().describe("Apifox URL, e.g. https://app.apifox.com/link/project/12345/apis/api-67890"),
      setProject: z.boolean().optional().describe("Whether to set the extracted project as current (default: false)"),
    },
    async ({ url, setProject }) => {
      const projectMatch = url.match(/project[/=](\d+)/i);
      const apiMatch = url.match(/api[s]?[/-](\d+)/i) ?? url.match(/api-detail[/-](\d+)/i);

      const result: Record<string, unknown> = {
        originalUrl: url,
        projectId: projectMatch ? parseInt(projectMatch[1], 10) : null,
        apiId: apiMatch ? parseInt(apiMatch[1], 10) : null,
      };

      if (setProject && result.projectId) {
        setCurrentProject(result.projectId as number);
        result.projectSet = true;
      }

      return textResult(result);
    },
  );
}
