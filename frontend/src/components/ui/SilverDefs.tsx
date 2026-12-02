/** Shared SVG gradient ("url(#silver-grad)") used by icons and project illustrations. */
export function SilverDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute" }}>
      <defs>
        <linearGradient id="silver-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#b9c3d6" />
          <stop offset="1" stopColor="#5e6a84" />
        </linearGradient>
      </defs>
    </svg>
  );
}
