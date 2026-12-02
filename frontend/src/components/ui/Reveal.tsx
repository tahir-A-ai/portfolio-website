"use client";

import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";

type RevealProps = {
  as?: ElementType;
  className?: string;
  /** Extra delay before the element fades in, in milliseconds. */
  delay?: number;
  style?: CSSProperties;
  id?: string;
  children: ReactNode;
  [key: string]: unknown;
};

// One shared observer for every revealed element on the page.
let observer: IntersectionObserver | null = null;

function getObserver(): IntersectionObserver | null {
  if (typeof window === "undefined" || !("IntersectionObserver" in window)) return null;
  if (!observer) {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer?.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
  }
  return observer;
}

/** Fades and un-blurs its content the first time it scrolls into view. */
export function Reveal({ as: Tag = "div", className, delay, style, children, ...rest }: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = getObserver();
    if (!io) {
      el.classList.add("is-visible");
      return;
    }
    io.observe(el);
    return () => io.unobserve(el);
  }, []);

  const mergedStyle = delay ? ({ ...style, "--reveal-delay": `${delay}ms` } as CSSProperties) : style;

  return (
    <Tag ref={ref} className={className ? `reveal ${className}` : "reveal"} style={mergedStyle} {...rest}>
      {children}
    </Tag>
  );
}
