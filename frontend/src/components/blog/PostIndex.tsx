"use client";

import { useRef, useState } from "react";

import { Spinner } from "@/components/ui/Icons";
import { fetchPostsPage } from "@/lib/api-client";
import type { Paginated, PostKind, PostSummary } from "@/lib/types";

import styles from "./PostIndex.module.css";
import { PostRow } from "./PostRow";

type Filter = PostKind | "all";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "essay", label: "Essays" },
  { value: "note", label: "Notes" },
  { value: "update", label: "Updates" },
];

type PostIndexProps = {
  initial: Paginated<PostSummary>;
};

export function PostIndex({ initial }: PostIndexProps) {
  const [filter, setFilter] = useState<Filter>("all");
  const [posts, setPosts] = useState(initial.results);
  const [count, setCount] = useState(initial.count);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState<"filter" | "more" | null>(null);
  const [error, setError] = useState(false);
  const [freshFrom, setFreshFrom] = useState(initial.results.length);
  const request = useRef<AbortController | null>(null);

  async function load(nextFilter: Filter, nextPage: number, mode: "filter" | "more") {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setLoading(mode);
    setError(false);
    try {
      const data = await fetchPostsPage(nextPage, nextFilter, controller.signal);
      if (mode === "filter") {
        setPosts(data.results);
        setFreshFrom(0);
      } else {
        setFreshFrom(posts.length);
        setPosts((current) => [...current, ...data.results.filter((p) => !current.some((c) => c.slug === p.slug))]);
      }
      setCount(data.count);
      setPage(nextPage);
    } catch (err) {
      if ((err as Error).name !== "AbortError") setError(true);
    } finally {
      if (request.current === controller) setLoading(null);
    }
  }

  function selectFilter(value: Filter) {
    if (value === filter) return;
    setFilter(value);
    void load(value, 1, "filter");
  }

  const hasMore = posts.length < count;

  return (
    <div>
      <div className={styles.toolbar}>
        <div className={styles.filters} role="group" aria-label="Filter posts by type">
          {FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              className={styles.filter}
              aria-pressed={filter === item.value}
              onClick={() => selectFilter(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <span className="muted" aria-live="polite" style={{ fontSize: 14 }}>
          {loading === "filter" ? "Loading…" : `${count} ${count === 1 ? "post" : "posts"}`}
        </span>
      </div>

      <div className={styles.list} data-loading={loading === "filter"}>
        {posts.length > 0 ? (
          posts.map((post, index) => (
            <PostRow
              key={`${filter}-${post.slug}`}
              post={post}
              showExcerpt
              className={styles.fresh}
              style={{ animationDelay: `${Math.max(0, index - freshFrom) * 70}ms` }}
            />
          ))
        ) : (
          <p className={`${styles.empty} muted`}>
            {filter === "all" ? "No posts yet. The first ones are on the way." : "No posts of this type yet."}
          </p>
        )}
      </div>

      <div className={styles.more} aria-live="polite">
        {hasMore && (
          <button type="button" className="btn btn-glass" onClick={() => load(filter, page + 1, "more")} disabled={loading !== null}>
            {loading === "more" ? (
              <>
                <Spinner size={16} /> Loading…
              </>
            ) : (
              "Load more posts"
            )}
          </button>
        )}
        {error && <span className={styles.error}>Couldn&apos;t load posts. Please try again.</span>}
      </div>
    </div>
  );
}
