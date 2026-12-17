type Direction = "up-right" | "down" | "right";

const PATHS: Record<Direction, string> = {
  "up-right": "M7 17 17 7M8 7h9v9",
  down: "M12 5v14M18 13l-6 6-6-6",
  right: "M5 12h14M13 6l6 6-6 6",
};

/**
 * Inline SVG arrow. Unicode arrows like ↗ (U+2197) have an emoji presentation, so Windows
 * renders them as blue Segoe UI Emoji tiles; an SVG looks the same on every platform.
 */
export default function Arrow({ direction = "up-right" }: { direction?: Direction }) {
  return (
    <svg
      className="arrow-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={PATHS[direction]} />
    </svg>
  );
}
