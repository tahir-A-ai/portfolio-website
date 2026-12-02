import type { ReactNode } from "react";

import type { ProjectIllustration } from "@/lib/types";

const SILVER = "url(#silver-grad)";
const HOLE = "#0A1020";

type ProjectArtProps = {
  variant: ProjectIllustration;
  height?: number;
  className?: string;
};

/** Animated silver line illustrations, one per kind of project. */
export function ProjectArt({ variant, height = 150, className }: ProjectArtProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 240 150"
      height={height}
      width={(height * 240) / 150}
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke={SILVER}
      strokeWidth={1.6}
    >
      {ART[variant] ?? ART.grid}
    </svg>
  );
}

const gridDelays = [0, 1.3, 2.4, 0.7, 1.9, 0.3, 1.6, 2.8, 1, 2.6, 0.2, 2.1, 2.5, 0.9, 1.5, 0.5];

const ART: Record<ProjectIllustration, ReactNode> = {
  grid: (
    <g className="float" fill={SILVER} strokeWidth={1.5}>
      {gridDelays.map((delay, i) => (
        <rect
          key={i}
          className="blink"
          x={62 + (i % 4) * 30}
          y={12 + Math.floor(i / 4) * 30}
          width="24"
          height="24"
          rx="5"
          style={{ animationDelay: `${delay}s` }}
        />
      ))}
    </g>
  ),
  graph: (
    <g className="float" style={{ animationDelay: "-2s" }}>
      <path className="flow" d="M120 30C120 80 36 70 36 118" />
      <path className="flow" d="M120 30C120 80 92 80 92 118" />
      <path className="flow" d="M120 30C120 80 148 80 148 118" />
      <path className="flow" d="M120 30C120 80 204 70 204 118" />
      <circle cx="120" cy="24" r="11" fill={SILVER} />
      <circle cx="36" cy="126" r="8" fill={HOLE} />
      <circle cx="92" cy="126" r="8" fill={HOLE} />
      <circle cx="148" cy="126" r="8" fill={HOLE} />
      <circle cx="204" cy="126" r="8" fill={SILVER} />
    </g>
  ),
  route: (
    <g className="float" style={{ animationDelay: "-4s" }}>
      <path className="flow" d="M18 128C64 128 52 36 102 36S146 112 180 106S220 40 226 22" />
      <circle cx="18" cy="128" r="7" fill={SILVER} />
      <circle cx="102" cy="36" r="6" fill={HOLE} />
      <rect x="171" y="97" width="18" height="18" rx="3" fill={HOLE} />
      <circle cx="226" cy="22" r="8" fill={SILVER} />
    </g>
  ),
  radar: (
    <g>
      <circle className="ring" cx="120" cy="75" r="72" />
      <circle className="ring" cx="120" cy="75" r="72" style={{ animationDelay: "1.2s" }} />
      <circle className="ring" cx="120" cy="75" r="72" style={{ animationDelay: "2.4s" }} />
      <path d="M120 75L148 56" />
      <circle cx="120" cy="75" r="6" fill={SILVER} />
      <circle cx="148" cy="56" r="7" fill={SILVER} />
      <circle cx="72" cy="44" r="4" fill={HOLE} />
      <circle cx="176" cy="112" r="4" fill={HOLE} />
      <circle cx="64" cy="108" r="4" fill={HOLE} />
    </g>
  ),
  wave: (
    <g>
      <g className="wave-move">
        <path d="M-60 52 Q-45 32 -30 52 T0 52 T30 52 T60 52 T90 52 T120 52 T150 52 T180 52 T210 52 T240 52 T270 52 T300 52" />
        <path
          d="M-60 78 Q-45 58 -30 78 T0 78 T30 78 T60 78 T90 78 T120 78 T150 78 T180 78 T210 78 T240 78 T270 78 T300 78"
          strokeOpacity="0.55"
        />
        <path
          d="M-60 104 Q-45 84 -30 104 T0 104 T30 104 T60 104 T90 104 T120 104 T150 104 T180 104 T210 104 T240 104 T270 104 T300 104"
          strokeOpacity="0.25"
        />
      </g>
      <circle className="pulse-soft" cx="60" cy="52" r="5" fill={SILVER} />
      <circle className="pulse-soft" cx="150" cy="78" r="5" fill={SILVER} style={{ animationDelay: "0.9s" }} />
      <circle className="pulse-soft" cx="210" cy="104" r="5" fill={SILVER} style={{ animationDelay: "1.8s" }} />
    </g>
  ),
  frames: (
    <g className="float" style={{ animationDelay: "-1s" }}>
      <rect x="14" y="40" width="48" height="70" rx="6" strokeOpacity="0.5" />
      <rect x="70" y="40" width="48" height="70" rx="6" strokeOpacity="0.7" />
      <rect x="126" y="34" width="60" height="82" rx="7" />
      <rect x="194" y="40" width="34" height="70" rx="6" strokeOpacity="0.35" />
      <rect className="flow" x="138" y="50" width="36" height="46" rx="4" />
      <circle className="pulse-soft" cx="148" cy="64" r="3" fill={SILVER} />
      <circle className="pulse-soft" cx="160" cy="58" r="3" fill={SILVER} style={{ animationDelay: "0.4s" }} />
      <circle className="pulse-soft" cx="166" cy="74" r="3" fill={SILVER} style={{ animationDelay: "0.8s" }} />
      <circle className="pulse-soft" cx="152" cy="84" r="3" fill={SILVER} style={{ animationDelay: "1.2s" }} />
    </g>
  ),
  code: (
    <g>
      <g fill={SILVER} stroke="none">
        <rect className="blink" x="30" y="30" width="70" height="7" rx="3.5" style={{ animationDelay: "0s" }} />
        <rect className="blink" x="44" y="48" width="96" height="7" rx="3.5" style={{ animationDelay: "0.6s" }} />
        <rect className="blink" x="44" y="66" width="58" height="7" rx="3.5" style={{ animationDelay: "1.2s" }} />
        <rect className="blink" x="58" y="84" width="84" height="7" rx="3.5" style={{ animationDelay: "1.8s" }} />
        <rect className="blink" x="44" y="102" width="40" height="7" rx="3.5" style={{ animationDelay: "2.4s" }} />
        <rect className="blink" x="30" y="120" width="26" height="7" rx="3.5" style={{ animationDelay: "3s" }} />
      </g>
      <g className="float">
        <circle cx="178" cy="70" r="26" fill={HOLE} />
        <path d="M196 89l18 18" strokeWidth="3" strokeLinecap="round" />
      </g>
    </g>
  ),
  board: (
    <g>
      <rect x="20" y="20" width="60" height="112" rx="8" strokeOpacity="0.45" />
      <rect x="90" y="20" width="60" height="112" rx="8" strokeOpacity="0.45" />
      <rect x="160" y="20" width="60" height="112" rx="8" strokeOpacity="0.45" />
      <rect x="28" y="32" width="44" height="20" rx="4" fill={HOLE} />
      <rect x="28" y="60" width="44" height="20" rx="4" fill={HOLE} />
      <rect x="168" y="32" width="44" height="20" rx="4" fill={SILVER} />
      <g className="float">
        <rect x="98" y="46" width="44" height="20" rx="4" fill={SILVER} />
      </g>
      <rect x="98" y="78" width="44" height="20" rx="4" fill={HOLE} />
    </g>
  ),
};
