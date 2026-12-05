"use client";

import { useRef, useState } from "react";

import { Spinner } from "@/components/ui/Icons";
import { fetchPostsPage } from "@/lib/api-client";
import type { Paginated, PostSummary } from "@/lib/types";

import styles from "./PostIndex.module.css";
import { PostRow } from "./PostRow";

type PostIndexProps = {
  initial: Paginated<PostSummary>;
};

export function PostIndex({ initial }: PostIndexProps) {
  const [posts, setPosts] = useState(initial.results);
  const [count, setCount] = useState(initial.count);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [freshFrom, setFreshFrom] = useState(initial.results.length);
  const request = useRef<AbortController | null>(null);

  async function loadMore() {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setError(false);
    try {
      const data = await fetchPostsPage(page + 1, controller.signal);
      setFreshFrom(posts.length);
      setPosts((current) => [...current, ...data.results.filter((p) => !current.some((c) => c.slug === p.slug))]);
      setCount(data.count);
      setPage(page + 1);
    } catch (err) {
      if ((err as Error).name !== "AbortError") setError(true);
    } finally {
      if (request.current === controller) setLoading(false);
    }
  }

  const hasMore = posts.length < count;

  return (
    <div>
      <p className={`${styles.count} muted`}>{count === 1 ? "1 post" : `${count} posts`}</p>

      <div className={styles.list}>
        {posts.length > 0 ? (
          posts.map((post, index) => (
            <PostRow
              key={post.slug}
              post={post}
              showExcerpt
              showThumbnail
              className={styles.fresh}
              style={{ animationDelay: `${Math.max(0, index - freshFrom) * 70}ms` }}
            />
          ))
        ) : (
          <p className={`${styles.empty} muted`}>No posts yet. The first ones are on the way.</p>
        )}
      </div>

      <div className={styles.more} aria-live="polite">
        {hasMore && (
          <button type="button" className="btn btn-glass" onClick={loadMore} disabled={loading}>
            {loading ? (
              <>
                <Spinner size={16} /> Loading…
              </>
            ) : (
              "Load more posts"
            )}
          </button>
        )}
        {error && <span className={styles.error}>Couldn&apos;t load more posts. Check your connection and try again.</span>}
      </div>
    </div>
  );
}
