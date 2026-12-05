import Link from "next/link";

import { ArrowRight, Download } from "@/components/ui/Icons";
import { site } from "@/lib/content";

import styles from "./Hero.module.css";
import { HeroCanvas } from "./HeroCanvas";

export function Hero() {
  return (
    <section id="top" className={styles.hero} aria-label="Introduction">
      <HeroCanvas />
      <div className={styles.shade} aria-hidden="true" />
      <div className={`container ${styles.content}`}>
        <Link href="/#experience" className={`pill blur-in ${styles.status}`} style={{ animationDelay: "0.5s" }}>
          <span className="status-dot" aria-hidden="true" />
          {site.role} at {site.employer}
        </Link>
        <h1 className={`${styles.name} chrome focus-in`} style={{ animationDelay: "0.65s" }}>
          {site.name}
        </h1>
        <p className={`${styles.tagline} focus-in`} style={{ animationDelay: "0.85s" }}>
          {site.tagline}
        </p>
        <div className={`${styles.actions} blur-in`} style={{ animationDelay: "1s" }}>
          <Link href="/#contact" className="btn btn-silver">
            Hire me for a project <ArrowRight size={16} />
          </Link>
          <a href={site.academicCvUrl} className="btn btn-glass" download>
            Academic CV <Download size={16} />
          </a>
        </div>
        <div className={`${styles.footer} blur-in`} style={{ animationDelay: "1.4s" }}>
          <span className="muted">Move your cursor over the metal.</span>
          <span className={styles.mouse} aria-hidden="true">
            <span />
          </span>
        </div>
      </div>
    </section>
  );
}
