import type { ApiResponse } from "@/types";

/** Typed fetch wrapper used by all client components. */
export async function api<T>(
  path: string,
  init?: RequestInit & { json?: unknown },
): Promise<ApiResponse<T>> {
  try {
    const { json, ...rest } = init ?? {};
    const res = await fetch(path, {
      ...rest,
      headers: {
        ...(json !== undefined ? { "Content-Type": "application/json" } : {}),
        ...rest.headers,
      },
      body: json !== undefined ? JSON.stringify(json) : rest.body,
    });
    const data = (await res.json()) as ApiResponse<T>;
    return data;
  } catch {
    return {
      ok: false,
      error: {
        code: "NETWORK",
        message: "Network error. Check your connection and try again.",
      },
    };
  }
}
