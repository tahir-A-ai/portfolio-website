import Link from "next/link";
import type { CSSProperties } from "react";

import { formatMonthYear } from "@/lib/format";
import type { PostSummary } from "@/lib/types";

import styles from "./PostRow.module.css";

type PostRowProps = {
  post: PostSummary;
  showExcerpt?: boolean;
  /** Show the post's thumbnail in place of the date column (used on /blog). */
  showThumbnail?: boolean;
  className?: string;
  style?: CSSProperties;
};

/** Ask Cloudinary for a small, cropped copy instead of the full-size upload. */
function thumbnailUrl(src: string): string {
  return src.includes("/image/upload/") ? src.replace("/image/upload/", "/image/upload/c_fill,w_320,h_224,g_auto,f_auto,q_auto/") : src;
}

/** A stable angle per post, so posts without an image still look distinct. */
function tiltFor(slug: string): number {
  let hash = 0;
  for (const char of slug) hash = (hash * 31 + char.charCodeAt(0)) % 360;
  return hash;
}

function Thumbnail({ post }: { post: PostSummary }) {
  if (post.cover_image) {
    return (
      <span className={styles.thumb}>
        {/* eslint-disable-next-line @next/next/no-img-element -- media is served by the Django backend / Cloudinary */}
        <img src={thumbnailUrl(post.cover_image)} alt="" width={160} height={112} loading="lazy" decoding="async" />
      </span>
    );
  }
  return (
    <span
      className={`${styles.thumb} ${styles.thumbEmpty}`}
      style={{ "--tilt": `${tiltFor(post.slug)}deg` } as CSSProperties}
      aria-hidden="true"
    />
  );
}

export function PostRow({ post, showExcerpt = false, showThumbnail = false, className, style }: PostRowProps) {
  const date = (
    <time className={styles.date} dateTime={post.published_at}>
      {formatMonthYear(post.published_at)}
    </time>
  );

  return (
    <Link
      href={`/blog/${post.slug}`}
      className={`${styles.row} ${showThumbnail ? styles.withThumb : ""} ${className ?? ""}`}
      style={style}
    >
      {showThumbnail ? <Thumbnail post={post} /> : date}
      <span className={styles.text}>
        <span className={styles.title}>{post.title}</span>
        {showExcerpt && <span className={styles.excerpt}>{post.excerpt}</span>}
      </span>
      <span className={styles.meta}>
        {showThumbnail && date}
        <span>{post.reading_time} min read</span>
      </span>
      <span className={styles.arrow} aria-hidden="true">
        →
      </span>
    </Link>
  );
}
