"use client";

import { useRef, type CSSProperties, type ElementType, type MouseEvent, type ReactNode } from "react";

type SpotlightPanelProps = {
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
  [key: string]: unknown;
};

/** A panel with a soft light that follows the mouse (uses the global .spot style). */
export function SpotlightPanel({ as: Tag = "div", className = "", style, children, ...rest }: SpotlightPanelProps) {
  const frame = useRef(0);

  function handleMove(event: MouseEvent<HTMLElement>) {
    const el = event.currentTarget;
    const { clientX, clientY } = event;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${clientX - rect.left}px`);
      el.style.setProperty("--my", `${clientY - rect.top}px`);
    });
  }

  return (
    <Tag className={`has-spot ${className}`} style={style} onMouseMove={handleMove} {...rest}>
      <span className="spot" aria-hidden="true" />
      {children}
    </Tag>
  );
}
