import { Briefcase, GradCap } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { SpotlightPanel } from "@/components/ui/SpotlightPanel";
import { certifications, education, roles, site } from "@/lib/content";

import styles from "./ExperienceSection.module.css";

export function ExperienceSection() {
  return (
    <section id="experience" className="section container" aria-labelledby="experience-title">
      <Reveal className="section-head">
        <h2 id="experience-title" className="section-title chrome">
          Experience &amp; education
        </h2>
        <span className="pill">
          <span className="status-dot" aria-hidden="true" />
          Currently employed · {site.employer}
        </span>
      </Reveal>

      <div className={styles.grid}>
        <Reveal>
          <SpotlightPanel className={`glass-panel ${styles.panel}`}>
            <div className={styles.label}>
              <Briefcase size={18} />
              <span className="eyebrow">Work</span>
            </div>
            <Reveal as="ol" className={styles.timeline}>
              <span className={styles.rail} aria-hidden="true">
                <span className={styles.railFill} />
              </span>
              {roles.map((role) => (
                <li key={role.title} className={styles.item}>
                  <span className={role.current ? styles.dotCurrent : styles.dot} aria-hidden="true" />
                  <span className={styles.periodRow}>
                    <span className="muted">{role.period}</span>
                    {role.current && <span className={styles.badge}>Current</span>}
                  </span>
                  <h3 className={styles.role}>{role.title}</h3>
                  <span className={styles.org}>{role.organisation}</span>
                  <p className={styles.desc}>{role.description}</p>
                </li>
              ))}
            </Reveal>
          </SpotlightPanel>
        </Reveal>

        <Reveal delay={90}>
          <SpotlightPanel className={`glass-panel ${styles.panel} ${styles.education}`}>
            <div className={styles.label}>
              <GradCap size={18} />
              <span className="eyebrow">Education</span>
            </div>
            <div className={styles.item} style={{ marginTop: 30 }}>
              <span className="muted" style={{ fontSize: 13 }}>
                {education.period}
              </span>
              <h3 className={styles.role}>{education.degree}</h3>
              <span className={styles.org}>{education.school}</span>
            </div>
            <div className={styles.stats}>
              {education.stats.map((stat) => (
                <div key={stat.label} className={styles.stat}>
                  <div className={`${styles.statValue} chrome`}>{stat.value}</div>
                  <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
            <div className={styles.certs}>
              <span className="eyebrow">Certifications</span>
              <ul>
                {certifications.map((cert) => (
                  <li key={cert.name} className={styles.cert}>
                    <span>{cert.name}</span>
                    <span className="muted" style={{ fontSize: 13 }}>
                      {cert.issuer}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </SpotlightPanel>
        </Reveal>
      </div>
    </section>
  );
}
