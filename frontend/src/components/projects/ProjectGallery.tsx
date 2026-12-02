"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { ArrowUpRight, Spinner } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { fetchProjectsPage } from "@/lib/api-client";
import { site } from "@/lib/content";
import type { Paginated, Project } from "@/lib/types";

import { ProjectCard } from "./ProjectCard";
import { ProjectDialog } from "./ProjectDialog";
import styles from "./ProjectGallery.module.css";

/** Hash values that belong to page sections, not projects. */
const SECTION_IDS = new Set(["top", "main", "work", "experience", "writing", "about", "contact"]);

type ProjectGalleryProps = {
  initial: Paginated<Project>;
};

function mergeProjects(current: Project[], incoming: Project[]): Project[] {
  const seen = new Set(current.map((p) => p.slug));
  return [...current, ...incoming.filter((p) => !seen.has(p.slug))];
}

function setHash(slug: string | null) {
  const url = slug ? `#${slug}` : `${window.location.pathname}${window.location.search}`;
  window.history.replaceState(window.history.state, "", url);
}

export function ProjectGallery({ initial }: ProjectGalleryProps) {
  const [projects, setProjects] = useState<Project[]>(initial.results);
  const [total, setTotal] = useState(initial.count);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const [freshFrom, setFreshFrom] = useState(initial.results.length);

  // Refs mirror state so the hash handler always sees the latest values.
  const projectsRef = useRef(projects);
  const pageRef = useRef(page);
  const totalRef = useRef(total);
  useEffect(() => {
    projectsRef.current = projects;
    pageRef.current = page;
    totalRef.current = total;
  }, [projects, page, total]);

  const hasMore = projects.length < total;

  const loadNextPage = useCallback(async (): Promise<Project[] | null> => {
    const nextPage = pageRef.current + 1;
    const data = await fetchProjectsPage(nextPage);
    const merged = mergeProjects(projectsRef.current, data.results);
    projectsRef.current = merged;
    pageRef.current = nextPage;
    totalRef.current = data.count;
    setFreshFrom((value) => Math.min(value, projectsRef.current.length - data.results.length));
    setProjects(merged);
    setPage(nextPage);
    setTotal(data.count);
    return merged;
  }, []);

  async function handleLoadMore() {
    setLoading(true);
    setError(false);
    try {
      setFreshFrom(projectsRef.current.length);
      await loadNextPage();
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  // Open the project named in the URL hash, loading more pages if it isn't shown yet.
  useEffect(() => {
    let cancelled = false;

    async function openFromHash() {
      const slug = decodeURIComponent(window.location.hash.slice(1));
      if (!slug || SECTION_IDS.has(slug)) return;
      let list = projectsRef.current;
      while (!list.some((p) => p.slug === slug) && list.length < totalRef.current) {
        try {
          const merged = await loadNextPage();
          if (!merged || cancelled) return;
          list = merged;
        } catch {
          return;
        }
      }
      if (!cancelled && list.some((p) => p.slug === slug)) setOpenSlug(slug);
    }

    const timer = window.setTimeout(openFromHash, 0);
    window.addEventListener("hashchange", openFromHash);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.removeEventListener("hashchange", openFromHash);
    };
  }, [loadNextPage]);

  const openProject = useCallback((slug: string) => {
    setOpenSlug(slug);
    setHash(slug);
  }, []);

  const closeProject = useCallback(() => {
    setOpenSlug(null);
    setHash(null);
  }, []);

  const openIndex = openSlug ? projects.findIndex((p) => p.slug === openSlug) : -1;
  const openProjectData = openIndex >= 0 ? projects[openIndex] : null;

  if (projects.length === 0) {
    return <p className={`${styles.empty} muted`}>Projects will appear here soon.</p>;
  }

  return (
    <>
      <div className={styles.grid}>
        {projects.map((project, index) =>
          index < initial.results.length ? (
            <Reveal key={project.slug} delay={(index % 2) * 90}>
              <ProjectCard project={project} index={index} onOpen={openProject} />
            </Reveal>
          ) : (
            <ProjectCard
              key={project.slug}
              project={project}
              index={index}
              onOpen={openProject}
              className={styles.fresh}
              style={{ animationDelay: `${Math.max(0, index - freshFrom) * 90}ms` }}
            />
          ),
        )}
      </div>

      <div className={styles.more} aria-live="polite">
        {hasMore ? (
          <>
            <button type="button" className="btn btn-glass" onClick={handleLoadMore} disabled={loading}>
              {loading ? (
                <>
                  <Spinner size={16} /> Loading…
                </>
              ) : (
                <>More projects</>
              )}
            </button>
            {error && <span className={styles.error}>Couldn&apos;t load more projects. Please try again.</span>}
          </>
        ) : (
          projects.length > initial.results.length && (
            <span className="muted">
              All {total} projects shown ·{" "}
              <a className={styles.github} href={site.github} target="_blank" rel="noopener noreferrer">
                More on GitHub <ArrowUpRight size={13} />
              </a>
            </span>
          )
        )}
      </div>

      {openProjectData && (
        <ProjectDialog
          project={openProjectData}
          number={openIndex + 1}
          total={total}
          previous={projects[(openIndex - 1 + projects.length) % projects.length]}
          next={projects[(openIndex + 1) % projects.length]}
          onNavigate={openProject}
          onClose={closeProject}
        />
      )}
    </>
  );
}
