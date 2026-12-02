import Link from "next/link";

import { ArrowRight } from "@/components/ui/Icons";

import styles from "./not-found.module.css";

export default function NotFound() {
  return (
    <section className={`container ${styles.wrap}`} aria-labelledby="not-found-title">
      <span className={`${styles.code} chrome`}>404</span>
      <h1 id="not-found-title" className={`${styles.title} focus-in`} style={{ animationDelay: "0.15s" }}>
        This page drifted off.
      </h1>
      <p className={`${styles.text} muted blur-in`} style={{ animationDelay: "0.3s" }}>
        The link may be old, or the page has moved. Let&apos;s get you back on track.
      </p>
      <div className={`${styles.actions} blur-in`} style={{ animationDelay: "0.45s" }}>
        <Link href="/" className="btn btn-silver">
          Back home <ArrowRight size={16} />
        </Link>
        <Link href="/blog" className="btn btn-glass">
          Read the blog
        </Link>
      </div>
    </section>
  );
}
