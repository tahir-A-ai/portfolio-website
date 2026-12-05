import { Download } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { SpotlightPanel } from "@/components/ui/SpotlightPanel";
import { about, site } from "@/lib/content";

import styles from "./AboutSection.module.css";

export function AboutSection() {
  return (
    <section id="about" className="section container" aria-labelledby="about-title">
      <Reveal>
        <SpotlightPanel className={`beam-border ${styles.panel}`}>
          <div className={styles.portrait} aria-hidden="true">
            <span className={styles.glow} />
            <span className={styles.halo} />
            <span className={styles.photo}>
              <span className={`${styles.initials} chrome`}>TA</span>
            </span>
            <span className={styles.orbit}>
              <span className={styles.satellite} />
            </span>
          </div>

          <div className={styles.text}>
            <Reveal as="h2" id="about-title" className="eyebrow" style={{ margin: 0, fontWeight: 400 }} delay={100}>
              About
            </Reveal>
            <Reveal as="p" className={styles.statement} delay={200}>
              {about.statement}
            </Reveal>
            <Reveal as="p" className={styles.interests} delay={300}>
              {about.interests}
            </Reveal>
            <Reveal delay={350}>
              <span className={`pill ${styles.availability}`}>
                <span className="status-dot" aria-hidden="true" />
                {site.availability}
              </span>
            </Reveal>
            <Reveal className={styles.actions} delay={400}>
              <a className="btn btn-silver btn-md" href={site.resumeUrl} download>
                Résumé <Download size={14} />
              </a>
              <a className="btn btn-glass btn-md" href={site.academicCvUrl} download>
                Academic CV <Download size={14} />
              </a>
              <a className="btn btn-glass btn-md" href={site.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn ↗
              </a>
            </Reveal>
          </div>
        </SpotlightPanel>
      </Reveal>
    </section>
  );
}
