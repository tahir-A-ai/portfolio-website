import type { ContactPayload, FieldErrors, Paginated, PostSummary, Project } from "./types";

/** Browser-side calls to the Django API (CORS-enabled). */

export const PUBLIC_API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000").replace(/\/$/, "");

async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`${PUBLIC_API_URL}${path}`, { headers: { Accept: "application/json" }, signal });
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return (await res.json()) as T;
}

export function fetchProjectsPage(page: number, signal?: AbortSignal) {
  return getJson<Paginated<Project>>(`/api/projects/?page=${page}`, signal);
}

export function fetchProject(slug: string, signal?: AbortSignal) {
  return getJson<Project>(`/api/projects/${encodeURIComponent(slug)}/`, signal);
}

export function fetchPostsPage(page: number, signal?: AbortSignal) {
  return getJson<Paginated<PostSummary>>(`/api/posts/?page=${page}&page_size=9`, signal);
}

/** Read, add or take back an upvote. Resolves to the post's current count. */
export async function sendUpvote(slug: string, method: "GET" | "POST" | "DELETE"): Promise<number> {
  const res = await fetch(`${PUBLIC_API_URL}/api/posts/${encodeURIComponent(slug)}/upvote/`, {
    method,
    headers: { Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return ((await res.json()) as { upvotes: number }).upvotes;
}

export type ContactResult = { ok: true } | { ok: false; status: number; errors: FieldErrors };

export async function sendContactMessage(payload: ContactPayload): Promise<ContactResult> {
  try {
    const res = await fetch(`${PUBLIC_API_URL}/api/contact/`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) return { ok: true };
    const errors = (await res.json().catch(() => ({}))) as FieldErrors;
    return { ok: false, status: res.status, errors };
  } catch {
    return { ok: false, status: 0, errors: {} };
  }
}
