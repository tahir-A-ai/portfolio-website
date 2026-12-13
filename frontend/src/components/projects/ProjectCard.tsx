"use client";

import { useRef, type CSSProperties, type MouseEvent } from "react";

import { ArrowRight, Play } from "@/components/ui/Icons";
import type { Project } from "@/lib/types";

import { ProjectArt } from "./ProjectArt";
import styles from "./ProjectCard.module.css";

type ProjectCardProps = {
  project: Project;
  index: number;
  onOpen: (slug: string) => void;
  style?: CSSProperties;
  className?: string;
};

export function ProjectCard({ project, index, onOpen, style, className }: ProjectCardProps) {
  const frame = useRef(0);

  function handleMove(event: MouseEvent<HTMLButtonElement>) {
    const el = event.currentTarget;
    const { clientX, clientY } = event;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const rect = el.getBoundingClientRect();
      const x = (clientX - rect.left) / rect.width;
      const y = (clientY - rect.top) / rect.height;
      el.style.setProperty("--rx", `${((0.5 - y) * 8).toFixed(2)}deg`);
      el.style.setProperty("--ry", `${((x - 0.5) * 10).toFixed(2)}deg`);
      el.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
      el.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
    });
  }

  function handleLeave(event: MouseEvent<HTMLButtonElement>) {
    cancelAnimationFrame(frame.current);
    event.currentTarget.style.setProperty("--rx", "0deg");
    event.currentTarget.style.setProperty("--ry", "0deg");
  }

  const number = String(index + 1).padStart(2, "0");

  return (
    <div id={project.slug} className={className} style={style}>
      <button
        type="button"
        className={`${styles.card} has-spot`}
        aria-haspopup="dialog"
        aria-label={`${project.title}: ${project.card_summary}${project.demo_video ? " Includes a demo video." : ""} View details`}
        onClick={() => onOpen(project.slug)}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
      >
        <span className="spot" aria-hidden="true" />
        <span className={styles.top}>
          <span className={styles.meta}>
            <span className="muted">
              {number} · {project.category}
            </span>
            {project.demo_video && (
              <span className={styles.demo} aria-hidden="true">
                <Play size={11} /> Demo video
              </span>
            )}
          </span>
          <span className={styles.arrow} aria-hidden="true">
            <ArrowRight size={16} />
          </span>
        </span>
        <ProjectArt variant={project.illustration} className={styles.art} />
        <span className={styles.body}>
          <span className={styles.title}>{project.title}</span>
          <span className={styles.summary}>{project.card_summary}</span>
          <span className={styles.more}>View details</span>
        </span>
      </button>
    </div>
  );
}
