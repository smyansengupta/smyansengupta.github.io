export type Theme = "light" | "dark";

export type Palette = {
  paper: string;
  card: string;
  ink: string;
  field: string;
  cobalt: string;
  cobaltFill: string;
  coral: string;
  onAccent: string;
  rise: string;
  shadow: string;
  pointAlpha: number;
};

export const PALETTES: Record<Theme, Palette> = {
  light: {
    paper: "#eceef4",
    card: "#f8f9fc",
    ink: "#141a3a",
    field: "#ffffff",
    cobalt: "#2447ff",
    cobaltFill: "#2447ff",
    coral: "#ff5236",
    onAccent: "#ffffff",
    rise: "#eff1fc",
    shadow: "rgba(20,26,58,0.16)",
    pointAlpha: 1,
  },
  dark: {
    paper: "#0e1330",
    card: "#171d42",
    ink: "#eceef4",
    field: "#0b0f27",
    cobalt: "#7b8fff",
    cobaltFill: "#2447ff",
    coral: "#ff5236",
    onAccent: "#ffffff",
    rise: "#18204f",
    shadow: "rgba(0,0,0,0.5)",
    pointAlpha: 0.85,
  },
};

export const THEME_KEY = "theme";

export function resolveTheme(stored: string | null, systemDark: boolean): Theme {
  if (stored === "light" || stored === "dark") return stored;
  return systemDark ? "dark" : "light";
}

/** Runs in <head> before first paint; mirrors resolveTheme. Receives only localStorage, matchMedia, document. */
export const THEME_INIT_SCRIPT = `(function(){var s=null;try{s=localStorage.getItem(${JSON.stringify(THEME_KEY)})}catch(e){}document.documentElement.dataset.theme=s==="light"||s==="dark"?s:matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"})()`;

function channels(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function luminance(hex: string): number {
  const [r, g, b] = channels(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2 contrast ratio between two `#rrggbb` colors. */
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Opaque `fg` at alpha `t` over `bg`, blended per sRGB channel. */
export function mixHex(fg: string, bg: string, t: number): string {
  const f = channels(fg);
  const b = channels(bg);
  const out = f.map((v, i) => Math.round(v * t + b[i] * (1 - t)));
  return "#" + out.map((v) => v.toString(16).padStart(2, "0")).join("");
}
