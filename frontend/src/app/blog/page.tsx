import type { Metadata } from "next";

import { PostIndex } from "@/components/blog/PostIndex";
import { Reveal } from "@/components/ui/Reveal";
import { getPostsPage } from "@/lib/api";

import styles from "./blog.module.css";

export const metadata: Metadata = {
  title: "Writing",
  description: "Short takes on new AI models, security issues and other tech news.",
};

export default async function BlogIndexPage() {
  const firstPage = await getPostsPage(1, 9);

  return (
    <div className={`container ${styles.page}`}>
      <header className={styles.header}>
        <span className="eyebrow blur-in" style={{ animationDelay: "0.2s" }}>
          Writing
        </span>
        <h1 className={`${styles.title} chrome focus-in`} style={{ animationDelay: "0.3s" }}>
          Thinking out loud
        </h1>
        <p className={`${styles.lead} focus-in`} style={{ animationDelay: "0.45s" }}>
          Short takes on new AI models, security issues and other tech news, written once I&apos;ve read up on them.
        </p>
      </header>
      <Reveal>
        <PostIndex initial={firstPage} />
      </Reveal>
    </div>
  );
}
