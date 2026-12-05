import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Markdown } from "@/components/blog/Markdown";
import { UpvoteButton } from "@/components/blog/UpvoteButton";
import { getAllPostSlugs, getPost } from "@/lib/api";
import { formatFullDate } from "@/lib/format";
import type { PostDetail } from "@/lib/types";

import styles from "./post.module.css";

/**
 * The whole page must come from static output: for a post that wasn't prerendered,
 * the first request waits for it to be generated, so a missing post gets a real 404
 * instead of a streamed fallback.
 */
export const ensureStatic = "navigation";

/** Prerender every published post; new posts render on first visit and are then cached. */
export async function generateStaticParams() {
  const slugs = await getAllPostSlugs();
  // Cache Components needs at least one entry; the placeholder resolves to a 404.
  return slugs.length > 0 ? slugs.map((slug) => ({ slug })) : [{ slug: "coming-soon" }];
}

export async function generateMetadata(props: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const post = await getPost(slug);
  return post ? { title: post.title, description: post.excerpt } : { title: "Post not found" };
}

/** Ask Cloudinary for a width that suits the article column instead of the full upload. */
function coverUrl(src: string): string {
  return src.includes("/image/upload/") ? src.replace("/image/upload/", "/image/upload/c_limit,w_1640,f_auto,q_auto/") : src;
}

function Article({ post }: { post: PostDetail }) {
  return (
    <article className={styles.article}>
      <header className={styles.header}>
        <Link
          href={post.is_research_note ? "/research#notes" : "/blog"}
          className={`${styles.back} link-muted blur-in`}
          style={{ animationDelay: "0.1s" }}
        >
          {post.is_research_note ? "← Research notes" : "← All writing"}
        </Link>
        <div className={`${styles.meta} blur-in`} style={{ animationDelay: "0.2s" }}>
          <time dateTime={post.published_at}>{formatFullDate(post.published_at)}</time>
          <span aria-hidden="true">·</span>
          <span>{post.reading_time} min read</span>
        </div>
        <h1 className={`${styles.title} chrome focus-in`} style={{ animationDelay: "0.3s" }}>
          {post.title}
        </h1>
        <p className={`${styles.lead} focus-in`} style={{ animationDelay: "0.45s" }}>
          {post.excerpt}
        </p>
      </header>

      {post.cover_image && (
        <figure className={`${styles.cover} rise-in`} style={{ animationDelay: "0.55s" }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- media is served by the Django backend / Cloudinary */}
          <img src={coverUrl(post.cover_image)} alt={post.cover_alt} />
        </figure>
      )}

      <div className={`${styles.body} rise-in`} style={{ animationDelay: "0.6s" }}>
        <Markdown source={post.body} />
      </div>

      <UpvoteButton slug={post.slug} />

      {(post.previous || post.next) && (
        <nav className={styles.pager} aria-label="More posts">
          {post.next ? (
            <Link href={`/blog/${post.next.slug}`} className={styles.pagerLink}>
              <span className="muted">← Newer</span>
              <span className={styles.pagerTitle}>{post.next.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {post.previous && (
            <Link href={`/blog/${post.previous.slug}`} className={`${styles.pagerLink} ${styles.pagerRight}`}>
              <span className="muted">Older →</span>
              <span className={styles.pagerTitle}>{post.previous.title}</span>
            </Link>
          )}
        </nav>
      )}
    </article>
  );
}

/**
 * The post is loaded before anything streams, so a missing post returns a real
 * 404 status. Existing posts are prerendered; new ones render on first visit.
 */
export default async function PostPage(props: PageProps<"/blog/[slug]">) {
  const { slug } = await props.params;
  const post = await getPost(slug);
  if (!post) notFound();

  return (
    <div className="container">
      <Article post={post} />
    </div>
  );
}
