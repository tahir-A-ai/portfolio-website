import type { Metadata } from "next";

import { PostIndex } from "@/components/blog/PostIndex";
import { Reveal } from "@/components/ui/Reveal";
import { getPostsPage } from "@/lib/api";

import styles from "./blog.module.css";

export const metadata: Metadata = {
  title: "Writing",
  description: "Notes and essays on AI agents, efficient inference and evaluation.",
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
          Notes from the work
        </h1>
        <p className={`${styles.lead} focus-in`} style={{ animationDelay: "0.45s" }}>
          Essays and working notes on AI agents, efficient inference and how we evaluate autonomous systems.
        </p>
      </header>
      <Reveal>
        <PostIndex initial={firstPage} />
      </Reveal>
    </div>
  );
}
