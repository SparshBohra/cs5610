import { apiBase } from "../../../client";
import type { Board } from "./types";

export async function request<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const response = await fetch(`${apiBase()}${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) {
    const data = (await response.json().catch(() => ({}))) as { message?: string };
    throw new Error(data.message || "Request failed");
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export function loadBoard(cid: string, userId: string, role: string) {
  const query = new URLSearchParams({ user: userId, role });
  return request<Board>(`/api/courses/${cid}/pazza?${query}`);
}
