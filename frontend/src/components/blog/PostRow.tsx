import Link from "next/link";
import type { CSSProperties } from "react";

import { formatMonthYear } from "@/lib/format";
import type { PostSummary } from "@/lib/types";

import styles from "./PostRow.module.css";

type PostRowProps = {
  post: PostSummary;
  showExcerpt?: boolean;
  className?: string;
  style?: CSSProperties;
};

export function PostRow({ post, showExcerpt = false, className, style }: PostRowProps) {
  return (
    <Link href={`/blog/${post.slug}`} className={`${styles.row} ${className ?? ""}`} style={style}>
      <time className={styles.date} dateTime={post.published_at}>
        {formatMonthYear(post.published_at)}
      </time>
      <span className={styles.text}>
        <span className={styles.title}>{post.title}</span>
        {showExcerpt && <span className={styles.excerpt}>{post.excerpt}</span>}
      </span>
      <span className={styles.meta}>
        <span>{post.kind_label}</span>
        <span aria-hidden="true">·</span>
        <span>{post.reading_time} min</span>
      </span>
      <span className={styles.arrow} aria-hidden="true">
        →
      </span>
    </Link>
  );
}
