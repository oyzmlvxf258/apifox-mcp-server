import { getConfig, getCurrentProjectId } from "./config.js";

const API_VERSION = "2024-03-28";

export async function request<T = unknown>(
  method: string,
  path: string,
  body?: unknown,
  query?: Record<string, string | number | boolean | undefined>,
): Promise<T> {
  const config = getConfig();
  const url = new URL(`${config.baseUrl}/api/v1/${path.replace(/^\/+/, "")}`);

  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null) {
        url.searchParams.set(k, String(v));
      }
    }
  }

  const headers: Record<string, string> = {
    Authorization: `Bearer ${config.accessToken}`,
    "X-Apifox-Api-Version": API_VERSION,
  };

  const projectId = getCurrentProjectId();
  if (projectId) {
    headers["X-Project-Id"] = String(projectId);
  }

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(url.toString(), {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    let detail = "";
    try {
      const err = await res.json() as Record<string, unknown>;
      detail = (err.message ?? err.errorMessage ?? err.error ?? "") as string;
    } catch {
      detail = await res.text().catch(() => "");
    }
    throw new Error(`Apifox API ${method} ${path} => HTTP ${res.status}: ${detail}`);
  }

  if (res.status === 204) return undefined as T;

  const json = await res.json();

  if (json && typeof json === "object" && "data" in json && "success" in json) {
    return (json as Record<string, unknown>).data as T;
  }
  return json as T;
}

export const get = <T = unknown>(path: string, query?: Record<string, string | number | boolean | undefined>) =>
  request<T>("GET", path, undefined, query);

export const post = <T = unknown>(path: string, body?: unknown, query?: Record<string, string | number | boolean | undefined>) =>
  request<T>("POST", path, body, query);

export const put = <T = unknown>(path: string, body?: unknown) =>
  request<T>("PUT", path, body);

export const patch = <T = unknown>(path: string, body?: unknown) =>
  request<T>("PATCH", path, body);

export const del = <T = unknown>(path: string, body?: unknown) =>
  request<T>("DELETE", path, body);

export function textResult(data: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
}

export function msgResult(msg: string) {
  return { content: [{ type: "text" as const, text: msg }] };
}
