import type { Metadata } from "next";
import Link from "next/link";

import { ProjectArt } from "@/components/projects/ProjectArt";
import { ArrowRight, ArrowUpRight } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { SpotlightPanel } from "@/components/ui/SpotlightPanel";
import {
  caseStudies,
  hire,
  practicalities,
  process,
  services,
} from "@/lib/hire";

import styles from "./hire.module.css";

export const metadata: Metadata = {
  title: "Hire me",
  description:
    "Full-stack web apps, backends, frontends and AI features for businesses in Pakistan and abroad.",
};

function Actions() {
  return (
    <div className={styles.actions}>
      <Link href="/#contact" className="btn btn-silver">
        Start a project <ArrowRight size={16} />
      </Link>
      {hire.bookingUrl && (
        <a
          href={hire.bookingUrl}
          className="btn btn-glass"
          target="_blank"
          rel="noopener noreferrer"
        >
          Book a call <ArrowUpRight size={16} />
        </a>
      )}
    </div>
  );
}

export default function HirePage() {
  return (
    <div className={`container ${styles.page}`}>
      <header className={styles.header}>
        <span className="eyebrow blur-in" style={{ animationDelay: "0.2s" }}>
          Hire
        </span>
        <h1
          className={`${styles.title} chrome focus-in`}
          style={{ animationDelay: "0.3s" }}
        >
          {hire.title}
        </h1>
        <p
          className={`${styles.lead} focus-in`}
          style={{ animationDelay: "0.45s" }}
        >
          {hire.lead}
        </p>
        <div className="blur-in" style={{ animationDelay: "0.6s" }}>
          <Actions />
        </div>
      </header>

      <section className={styles.block} aria-labelledby="services-title">
        <Reveal as="h2" id="services-title" className={styles.blockTitle}>
          What I can build for you
        </Reveal>
        <Reveal className={styles.services}>
          {services.map((service) => (
            <SpotlightPanel key={service.title} className={styles.service}>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
              <p className={styles.examples}>{service.examples}</p>
            </SpotlightPanel>
          ))}
        </Reveal>
      </section>

      <section className={styles.block} aria-labelledby="cases-title">
        <Reveal as="h2" id="cases-title" className={styles.blockTitle}>
          Recent work
        </Reveal>
        <div className={styles.cases}>
          {caseStudies.map((study, index) => (
            <Reveal key={study.title} delay={index * 90}>
              <SpotlightPanel as="article" className={styles.case}>
                <div className={styles.caseArt}>
                  <ProjectArt variant={study.illustration} height={130} />
                </div>
                <div className={styles.caseBody}>
                  <h3 className={styles.caseTitle}>{study.title}</h3>
                  <dl className={styles.story}>
                    <div>
                      <dt>The problem</dt>
                      <dd>{study.problem}</dd>
                    </div>
                    <div>
                      <dt>What I built</dt>
                      <dd>{study.built}</dd>
                    </div>
                    <div>
                      <dt>The result</dt>
                      <dd>{study.result}</dd>
                    </div>
                  </dl>
                  <div className={styles.caseFoot}>
                    <ul className={styles.stack} aria-label="Built with">
                      {study.stack.map((tech) => (
                        <li key={tech} className="chip">
                          {tech}
                        </li>
                      ))}
                    </ul>
                    {study.repoUrl && (
                      <a
                        href={study.repoUrl}
                        className="link-muted"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Code on GitHub <ArrowUpRight size={13} />
                      </a>
                    )}
                  </div>
                </div>
              </SpotlightPanel>
            </Reveal>
          ))}
        </div>
      </section>

      <section className={styles.block} aria-labelledby="process-title">
        <Reveal as="h2" id="process-title" className={styles.blockTitle}>
          How a project runs
        </Reveal>
        <Reveal as="ol" className={styles.process}>
          {process.map((step) => (
            <li key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </Reveal>
      </section>

      <Reveal>
        <SpotlightPanel
          as="section"
          className={`glass-panel beam-border ${styles.closing}`}
          aria-labelledby="closing-title"
        >
          <div className={styles.closingText}>
            <h2 id="closing-title" className={`${styles.closingTitle} chrome`}>
              Have a project in mind?
            </h2>
            <p className="muted">
              Tell me what you need. I&apos;ll reply with questions or a next
              step.
            </p>
            <Actions />
          </div>
          <dl className={styles.practical}>
            {practicalities.map((item) => (
              <div key={item.label}>
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>
        </SpotlightPanel>
      </Reveal>
    </div>
  );
}
