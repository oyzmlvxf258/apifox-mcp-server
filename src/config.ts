export interface ApifoxConfig {
  accessToken: string;
  baseUrl: string;
  defaultProjectId: number | null;
  readonly: boolean;
}

let _config: ApifoxConfig | null = null;
let currentProjectId: number | null = null;

function loadConfigInternal(): ApifoxConfig {
  const accessToken = process.env.APIFOX_ACCESS_TOKEN;
  if (!accessToken) {
    throw new Error("APIFOX_ACCESS_TOKEN is required");
  }

  const baseUrl = (process.env.APIFOX_BASE_URL || "https://api.apifox.com").replace(/\/+$/, "");
  const defaultProjectId = process.env.APIFOX_PROJECT_ID ? parseInt(process.env.APIFOX_PROJECT_ID, 10) : null;
  const readonly = process.env.APIFOX_READONLY === "true";

  if (defaultProjectId) {
    currentProjectId = defaultProjectId;
  }

  return { accessToken, baseUrl, defaultProjectId, readonly };
}

export function getConfig(): ApifoxConfig {
  if (!_config) {
    _config = loadConfigInternal();
  }
  return _config;
}

export function setCurrentProject(projectId: number): void {
  currentProjectId = projectId;
}

export function getProjectId(explicit?: number): number {
  const id = explicit ?? currentProjectId;
  if (!id) {
    throw new Error("No project selected. Use set_project first or pass projectId.");
  }
  return id;
}

export function getCurrentProjectId(): number | null {
  return currentProjectId;
}

export function checkWritable(): void {
  if (getConfig().readonly) {
    throw new Error("Read-only mode. Set APIFOX_READONLY=false to enable write operations.");
  }
}
