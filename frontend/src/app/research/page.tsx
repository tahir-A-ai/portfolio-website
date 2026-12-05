import type { Metadata } from "next";
import Link from "next/link";

import { PostRow } from "@/components/blog/PostRow";
import { ProjectArt } from "@/components/projects/ProjectArt";
import { ArrowUpRight, Download } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { SpotlightPanel } from "@/components/ui/SpotlightPanel";
import { getResearchNotes } from "@/lib/api";
import { certifications, education, site } from "@/lib/content";
import { interests, research, researchProjects } from "@/lib/research";

import styles from "./research.module.css";

export const metadata: Metadata = {
  title: "Research",
  description: "Research interests, projects and notes on efficient inference, multi-agent systems and agent evaluation.",
};

function Actions() {
  return (
    <div className={styles.actions}>
      <a href={site.academicCvUrl} className="btn btn-silver" download>
        Academic CV <Download size={16} />
      </a>
      <Link href="/#contact" className="btn btn-glass">
        Get in touch
      </Link>
    </div>
  );
}

export default async function ResearchPage() {
  const { results: notes } = await getResearchNotes();
  const profiles = [
    { label: "Google Scholar", href: research.googleScholarUrl },
    { label: "ORCID", href: research.orcidUrl },
    { label: "GitHub", href: site.github },
    { label: "LinkedIn", href: site.linkedin },
  ].filter((profile) => profile.href);

  return (
    <div className={`container ${styles.page}`}>
      <header className={styles.header}>
        <span className="eyebrow blur-in" style={{ animationDelay: "0.2s" }}>
          Research
        </span>
        <h1 className={`${styles.title} chrome focus-in`} style={{ animationDelay: "0.3s" }}>
          {research.title}
        </h1>
        <p className={`${styles.lead} focus-in`} style={{ animationDelay: "0.45s" }}>
          {research.lead}
        </p>
        <div className="blur-in" style={{ animationDelay: "0.6s" }}>
          <Actions />
        </div>
      </header>

      <section className={styles.block} aria-labelledby="interests-title">
        <Reveal as="h2" id="interests-title" className={styles.blockTitle}>
          Questions I&apos;m working on
        </Reveal>
        <div className={styles.interests}>
          {interests.map((interest, index) => (
            <Reveal key={interest.area} delay={index * 90}>
              <SpotlightPanel className={styles.interest}>
                <h3>{interest.area}</h3>
                <p>{interest.question}</p>
              </SpotlightPanel>
            </Reveal>
          ))}
        </div>
      </section>

      <section className={styles.block} aria-labelledby="projects-title">
        <Reveal as="h2" id="projects-title" className={styles.blockTitle}>
          Research projects
        </Reveal>
        <div className={styles.projects}>
          {researchProjects.map((project, index) => (
            <Reveal key={project.title} delay={index * 90}>
              <SpotlightPanel as="article" className={styles.project}>
                <div className={styles.projectArt}>
                  <ProjectArt variant={project.illustration} height={130} />
                </div>
                <div className={styles.projectBody}>
                  <div>
                    <h3 className={styles.projectTitle}>{project.title}</h3>
                    <p className={styles.projectContext}>{project.context}</p>
                  </div>
                  <dl className={styles.story}>
                    <div>
                      <dt>Question</dt>
                      <dd>{project.question}</dd>
                    </div>
                    <div>
                      <dt>Method</dt>
                      <dd>{project.method}</dd>
                    </div>
                    <div>
                      <dt>Finding</dt>
                      <dd>{project.finding}</dd>
                    </div>
                  </dl>
                </div>
              </SpotlightPanel>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="notes" className={styles.block} aria-labelledby="notes-title">
        <Reveal className={styles.blockHead}>
          <h2 id="notes-title" className={styles.blockTitle}>
            Research notes
          </h2>
          <p className="muted">Write-ups of experiments: what I tried, how I measured it and what I found.</p>
        </Reveal>
        <Reveal className={styles.notes}>
          {notes.length > 0 ? (
            notes.map((note) => <PostRow key={note.slug} post={note} showExcerpt showThumbnail />)
          ) : (
            <p className={`${styles.empty} muted`}>The first write-ups are on the way.</p>
          )}
        </Reveal>
      </section>

      <section className={styles.block} aria-labelledby="education-title">
        <Reveal as="h2" id="education-title" className={styles.blockTitle}>
          Education
        </Reveal>
        <Reveal>
          <SpotlightPanel className={`glass-panel ${styles.education}`}>
            <div className={styles.degree}>
              <span className="muted">{education.period}</span>
              <h3>{education.degree}</h3>
              <p>{education.school}</p>
            </div>
            <ul className={styles.stats}>
              {education.stats.map((stat) => (
                <li key={stat.label}>
                  <strong className="chrome">{stat.value}</strong>
                  <span className="muted">{stat.label}</span>
                </li>
              ))}
            </ul>
            <div className={styles.lists}>
              <div>
                <h4>Coursework</h4>
                <ul className={styles.chips}>
                  {education.coursework.map((course) => (
                    <li key={course} className="chip">
                      {course}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4>Certifications</h4>
                <ul className={styles.chips}>
                  {certifications.map((cert) => (
                    <li key={cert.name} className="chip">
                      {cert.name}, {cert.issuer}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </SpotlightPanel>
        </Reveal>
      </section>

      <Reveal>
        <SpotlightPanel as="section" className={`glass-panel beam-border ${styles.closing}`} aria-labelledby="closing-title">
          <div className={styles.closingText}>
            <h2 id="closing-title" className={`${styles.closingTitle} chrome`}>
              What I&apos;m looking for
            </h2>
            <p>{research.goal}</p>
            <p className="muted">References are available on request.</p>
            <Actions />
          </div>
          {profiles.length > 0 && (
            <ul className={styles.profiles} aria-label="Profiles">
              {profiles.map((profile) => (
                <li key={profile.label}>
                  <a href={profile.href} target="_blank" rel="noopener noreferrer">
                    <span>{profile.label}</span>
                    <ArrowUpRight size={14} />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </SpotlightPanel>
      </Reveal>
    </div>
  );
}
