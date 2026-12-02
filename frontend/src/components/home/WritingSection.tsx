import Link from "next/link";

import { PostRow } from "@/components/blog/PostRow";
import { Reveal } from "@/components/ui/Reveal";
import { getPostsPage } from "@/lib/api";

import styles from "./WritingSection.module.css";

export async function WritingSection() {
  const { results: posts } = await getPostsPage(1, 3);

  return (
    <section id="writing" className="section container" aria-labelledby="writing-title">
      <Reveal className="section-head">
        <h2 id="writing-title" className="section-title chrome">
          Writing
        </h2>
        <Link href="/blog" className="link-muted" style={{ fontSize: 15 }}>
          All posts →
        </Link>
      </Reveal>
      <Reveal className={styles.list}>
        {posts.length > 0 ? (
          posts.map((post) => <PostRow key={post.slug} post={post} />)
        ) : (
          <p className={`${styles.empty} muted`}>New posts are on the way.</p>
        )}
      </Reveal>
    </section>
  );
}
