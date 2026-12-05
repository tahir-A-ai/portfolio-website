import { ContactForm } from "@/components/contact/ContactForm";
import { CopyEmailButton } from "@/components/ui/CopyEmailButton";
import { ArrowUpRight, Download } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { SpotlightPanel } from "@/components/ui/SpotlightPanel";
import { site } from "@/lib/content";

import styles from "./ContactSection.module.css";

export function ContactSection() {
  return (
    <section id="contact" className="section container" aria-labelledby="contact-title" style={{ paddingTop: 200 }}>
      <Reveal className={styles.head}>
        <h2 id="contact-title" className={`${styles.title} chrome`}>
          Let&apos;s build something.
        </h2>
        <p className={styles.lead}>Hiring for a project, or reaching out about research or study? Send a message, or reach me directly.</p>
      </Reveal>

      <Reveal>
        <SpotlightPanel className={`glass-panel ${styles.panel}`}>
          <div className={styles.formSide}>
            <ContactForm />
          </div>
          <aside className={styles.direct} aria-label="Direct contact">
            <span className="eyebrow">Or reach me directly</span>
            <a className={styles.email} href={`mailto:${site.email}`}>
              {site.email}
            </a>
            <div className={styles.buttons}>
              <a className="btn btn-silver btn-md" href={`mailto:${site.email}`}>
                Email me
              </a>
              <CopyEmailButton email={site.email} className="btn btn-glass btn-md" />
            </div>
            <ul className={styles.links}>
              <li>
                <a href={site.linkedin} target="_blank" rel="noopener noreferrer">
                  <span>LinkedIn</span>
                  <ArrowUpRight size={14} />
                </a>
              </li>
              <li>
                <a href={site.github} target="_blank" rel="noopener noreferrer">
                  <span>GitHub</span>
                  <ArrowUpRight size={14} />
                </a>
              </li>
              <li>
                <a href={site.resumeUrl} download>
                  <span>Résumé (PDF)</span>
                  <Download size={14} />
                </a>
              </li>
              <li>
                <a href={site.academicCvUrl} download>
                  <span>Academic CV (PDF)</span>
                  <Download size={14} />
                </a>
              </li>
            </ul>
            <span className="muted" style={{ fontSize: 13, marginTop: "auto" }}>
              {site.location} · {site.timezone}
            </span>
          </aside>
        </SpotlightPanel>
      </Reveal>
    </section>
  );
}
