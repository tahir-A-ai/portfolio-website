import { cacheLife } from "next/cache";
import Link from "next/link";

import { site } from "@/lib/content";

import styles from "./SiteFooter.module.css";

async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

export function SiteFooter() {
  return (
    <footer className="container">
      <div className={styles.footer}>
        <span className="muted">
          © <CurrentYear /> {site.name} · {site.location}
        </span>
        <div className={styles.links}>
          <a className="link-muted" href={site.github} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          <a className="link-muted" href={site.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
          <Link className="link-muted" href="/#top">
            Back to top ↑
          </Link>
        </div>
      </div>
    </footer>
  );
}
