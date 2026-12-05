import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import type { Paginated, PostDetail, PostSummary, Project } from "./types";

/**
 * Server-side data access. Results are cached and refreshed about once a minute,
 * so a post published in the Django admin shows up without a rebuild.
 * Every helper degrades to an empty result if the API is unreachable.
 */

const API_URL = (process.env.API_URL ?? "http://127.0.0.1:8000").replace(/\/$/, "");

const EMPTY_PAGE = { count: 0, next: null, previous: null, results: [] };

async function getJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, { headers: { Accept: "application/json" } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function getProjectsPage(page = 1): Promise<Paginated<Project>> {
  "use cache";
  cacheLife("minutes");
  cacheTag("projects");
  return (await getJson<Paginated<Project>>(`/api/projects/?page=${page}`)) ?? EMPTY_PAGE;
}

export async function getPostsPage(page = 1, pageSize = 9): Promise<Paginated<PostSummary>> {
  "use cache";
  cacheLife("minutes");
  cacheTag("posts");
  return (await getJson<Paginated<PostSummary>>(`/api/posts/?page=${page}&page_size=${pageSize}`)) ?? EMPTY_PAGE;
}

export async function getResearchNotes(): Promise<Paginated<PostSummary>> {
  "use cache";
  cacheLife("minutes");
  cacheTag("posts");
  return (await getJson<Paginated<PostSummary>>(`/api/posts/?research=true&page_size=50`)) ?? EMPTY_PAGE;
}

export async function getPost(slug: string): Promise<PostDetail | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("posts", `post:${slug}`);
  return getJson<PostDetail>(`/api/posts/${encodeURIComponent(slug)}/`);
}

export async function getAllPostSlugs(): Promise<string[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("posts");
  // Blog posts and research notes share the /blog/<slug> page.
  const page = await getJson<Paginated<PostSummary>>(`/api/posts/?research=all&page_size=50`);
  return page?.results.map((post) => post.slug) ?? [];
}
