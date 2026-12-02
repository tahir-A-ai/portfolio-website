"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type SyntheticEvent } from "react";

import { ArrowUpRight, Close, GitHubMark } from "@/components/ui/Icons";
import type { Project } from "@/lib/types";

import { ProjectArt } from "./ProjectArt";
import styles from "./ProjectDialog.module.css";

type ProjectDialogProps = {
  project: Project;
  number: number;
  total: number;
  previous: Project;
  next: Project;
  onNavigate: (slug: string) => void;
  onClose: () => void;
};

const CLOSE_MS = 280;

function lockScroll(): () => void {
  const html = document.documentElement;
  const scrollbar = window.innerWidth - html.clientWidth;
  html.style.overflow = "hidden";
  if (scrollbar > 0) html.style.paddingRight = `${scrollbar}px`;
  return () => {
    html.style.overflow = "";
    html.style.paddingRight = "";
  };
}

export function ProjectDialog({ project, number, total, previous, next, onNavigate, onClose }: ProjectDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [closing, setClosing] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    const unlock = lockScroll();
    return () => {
      clearTimeout(closeTimer.current);
      unlock();
      if (dialog?.open) dialog.close();
    };
  }, []);

  const requestClose = useCallback(() => {
    if (closeTimer.current) return;
    setClosing(true);
    closeTimer.current = setTimeout(() => {
      dialogRef.current?.close();
      onClose();
    }, CLOSE_MS);
  }, [onClose]);

  function handleCancel(event: SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault(); // Esc: run our closing animation instead of closing instantly.
    requestClose();
  }

  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) requestClose();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      onNavigate(next.slug);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      onNavigate(previous.slug);
    }
  }

  const titleId = `project-title-${project.slug}`;

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      data-closing={closing}
      aria-labelledby={titleId}
      onCancel={handleCancel}
      onClick={handleBackdropClick}
      onKeyDown={handleKeyDown}
    >
      <article className={styles.sheet}>
        <div className={styles.hero}>
          <span className={`${styles.counter} muted`}>
            {String(number).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </span>
          <button type="button" className={styles.close} aria-label="Close project details" onClick={requestClose}>
            <Close size={14} />
          </button>
          <div key={`art-${project.slug}`} className={styles.swap}>
            <ProjectArt variant={project.illustration} height={170} className={styles.art} />
          </div>
        </div>

        <div key={`body-${project.slug}`} className={`${styles.body} ${styles.swap}`}>
          <div className={styles.main}>
            <span className="muted" style={{ fontSize: 13 }}>
              {project.category} · {project.context}
            </span>
            <h2 id={titleId} className={`${styles.title} chrome`}>
              {project.title}
            </h2>
            <p className={styles.summary}>{project.summary}</p>
            {project.highlights.length > 0 && (
              <>
                <span className="eyebrow" style={{ marginTop: 10 }}>
                  What I did
                </span>
                <ul className={styles.list}>
                  {project.highlights.map((text) => (
                    <li key={text}>
                      <span className={styles.bullet} aria-hidden="true" />
                      <span>{text}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>

          <aside className={styles.side}>
            {project.metrics.map((metric) => (
              <div key={metric.value + metric.label} className={styles.metric}>
                <div className={`${styles.metricValue} chrome`}>{metric.value}</div>
                <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>
                  {metric.label}
                </div>
              </div>
            ))}
            {project.tech_stack.length > 0 && (
              <>
                <span className="eyebrow" style={{ marginTop: 8 }}>
                  Built with
                </span>
                <ul className={styles.stack}>
                  {project.tech_stack.map((item) => (
                    <li key={item} className="chip">
                      {item}
                    </li>
                  ))}
                </ul>
              </>
            )}
            {project.repo_url ? (
              <a className="btn btn-silver btn-md" style={{ marginTop: 10 }} href={project.repo_url} target="_blank" rel="noopener noreferrer">
                <GitHubMark size={15} /> View on GitHub <ArrowUpRight size={14} />
              </a>
            ) : project.is_internal ? (
              <p className="muted" style={{ margin: "10px 0 0", fontSize: 13 }}>
                Internal project; the code isn&apos;t public.
              </p>
            ) : null}
          </aside>
        </div>

        <nav aria-label="Other projects" className={styles.footer}>
          <button type="button" className={styles.navButton} onClick={() => onNavigate(previous.slug)}>
            <span className="muted" style={{ fontSize: 12 }}>
              <span className={styles.navArrowLeft}>←</span> Previous
            </span>
            <span className={styles.navTitle}>{previous.title}</span>
          </button>
          <span className={`${styles.hint} muted`}>Esc to close · ← → to browse</span>
          <button type="button" className={`${styles.navButton} ${styles.navNext}`} onClick={() => onNavigate(next.slug)}>
            <span className="muted" style={{ fontSize: 12 }}>
              Next <span className={styles.navArrowRight}>→</span>
            </span>
            <span className={styles.navTitle}>{next.title}</span>
          </button>
        </nav>
      </article>
    </dialog>
  );
}
