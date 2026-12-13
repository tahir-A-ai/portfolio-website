"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type SyntheticEvent } from "react";

import { ArrowUpRight, Close, GitHubMark, Play } from "@/components/ui/Icons";
import type { Project } from "@/lib/types";

import { ProjectArt } from "./ProjectArt";
import styles from "./ProjectDialog.module.css";

/** Cloudinary serves a quality-tuned copy of the video and a still frame (at 2s) for the poster. */
function demoSources(src: string): { video: string; poster?: string } {
  if (!src.includes("/video/upload/")) return { video: src };
  return {
    video: src.replace("/video/upload/", "/video/upload/q_auto/"),
    poster: src.replace("/video/upload/", "/video/upload/so_2,w_1280,q_auto/").replace(/\.(mp4|webm|mov)$/i, ".jpg"),
  };
}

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
  const heroRef = useRef<HTMLDivElement>(null);
  // Remember which project's demo is open, so browsing to another project shows its art again.
  const [demoFor, setDemoFor] = useState<string | null>(null);
  const watching = Boolean(project.demo_video) && demoFor === project.slug;

  function toggleDemo() {
    if (watching) {
      setDemoFor(null);
      return;
    }
    setDemoFor(project.slug);
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    heroRef.current?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
  }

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
    // Arrow keys on a focused video seek it; don't also switch project.
    if (event.target instanceof HTMLElement && event.target.closest("video")) return;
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
        <div ref={heroRef} className={`${styles.hero} ${watching ? styles.heroVideo : ""}`}>
          <span className={`${styles.counter} muted`}>
            {String(number).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </span>
          <button type="button" className={styles.close} aria-label="Close project details" onClick={requestClose}>
            <Close size={14} />
          </button>
          {watching && project.demo_video ? (
            <div key={`video-${project.slug}`} className={`${styles.player} ${styles.swap}`}>
              <video
                src={demoSources(project.demo_video).video}
                poster={demoSources(project.demo_video).poster}
                controls
                autoPlay
                playsInline
                preload="auto"
                aria-label={`${project.title} demo video`}
              >
                Your browser can&apos;t play this video.{" "}
                <a href={project.demo_video} target="_blank" rel="noopener noreferrer">
                  Open it directly
                </a>
                .
              </video>
            </div>
          ) : (
            <div key={`art-${project.slug}`} className={styles.swap}>
              <ProjectArt variant={project.illustration} height={170} className={styles.art} />
            </div>
          )}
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
            {project.demo_video && (
              <button
                type="button"
                className="btn btn-silver btn-md"
                style={{ marginTop: 10 }}
                aria-pressed={watching}
                onClick={toggleDemo}
              >
                {watching ? (
                  <>
                    <Close size={13} /> Hide demo
                  </>
                ) : (
                  <>
                    <Play size={14} /> Watch demo
                  </>
                )}
              </button>
            )}
            {project.repo_url ? (
              <a
                className={`btn ${project.demo_video ? "btn-glass" : "btn-silver"} btn-md`}
                style={{ marginTop: project.demo_video ? 0 : 10 }}
                href={project.repo_url}
                target="_blank"
                rel="noopener noreferrer"
              >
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
