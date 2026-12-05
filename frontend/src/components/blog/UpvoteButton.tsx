"use client";

import { useEffect, useState } from "react";

import { sendUpvote } from "@/lib/api-client";

import styles from "./UpvoteButton.module.css";

const STORAGE_KEY = "upvoted-posts";

function readVoted(): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function writeVoted(slugs: string[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(slugs));
  } catch {
    // Private browsing can block storage; the vote still counts.
  }
}

/** Anonymous upvote. The browser remembers which posts this visitor has upvoted. */
export function UpvoteButton({ slug }: { slug: string }) {
  const [count, setCount] = useState<number | null>(null);
  const [voted, setVoted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    sendUpvote(slug, "GET")
      .then((value) => active && setCount(value))
      .catch(() => active && setCount(null))
      .finally(() => active && setVoted(readVoted().includes(slug)));
    return () => {
      active = false;
    };
  }, [slug]);

  async function toggle() {
    const next = !voted;
    setBusy(true);
    setError("");
    setVoted(next);
    setCount((c) => (c === null ? c : Math.max(0, c + (next ? 1 : -1))));
    try {
      setCount(await sendUpvote(slug, next ? "POST" : "DELETE"));
      const others = readVoted().filter((s) => s !== slug);
      writeVoted(next ? [...others, slug] : others);
    } catch {
      setVoted(!next);
      setCount((c) => (c === null ? c : Math.max(0, c + (next ? -1 : 1))));
      setError("Your upvote didn't go through. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={styles.wrap}>
      <p className={styles.prompt}>Found this useful?</p>
      <button type="button" className={styles.button} aria-pressed={voted} onClick={toggle} disabled={busy}>
        <svg className={styles.icon} viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path d="M12 4 4 13h5v7h6v-7h5z" />
        </svg>
        <span>{voted ? "Upvoted" : "Upvote"}</span>
        {count !== null && (
          <span className={styles.count} aria-label={`${count} ${count === 1 ? "upvote" : "upvotes"}`}>
            {count}
          </span>
        )}
      </button>
      <span className={styles.error} role="status">
        {error}
      </span>
    </div>
  );
}
