/**
 * Geometry for the "Based in" locator map: Massachusetts Bay, Cape Ann to Cape Cod, with Boston marked.
 * Hand-traced and simplified at roughly 1 km resolution from public geographic reference, so it is a
 * stylised locator, not a survey. Points are [lat, lon]. Projection is equirectangular, with longitude
 * scaled by cos(mid-latitude) so shapes keep their proportions at this latitude.
 */

export type LatLon = readonly [lat: number, lon: number];

export const BOUNDS = { latMin: 41.64, latMax: 42.7, lonMin: -71.45, lonMax: -69.88 } as const;

export const BOSTON: LatLon = [42.3601, -71.0589];

/** viewBox width; height follows from the bounds. */
export const MAP_W = 300;
const K = Math.cos((((BOUNDS.latMin + BOUNDS.latMax) / 2) * Math.PI) / 180);
const S = MAP_W / ((BOUNDS.lonMax - BOUNDS.lonMin) * K); // viewBox units per degree of latitude
export const MAP_H = Math.round((BOUNDS.latMax - BOUNDS.latMin) * S * 10) / 10;

export function project([lat, lon]: LatLon): [number, number] {
  return [(lon - BOUNDS.lonMin) * K * S, (BOUNDS.latMax - lat) * S];
}

export function unproject(x: number, y: number): [number, number] {
  return [BOUNDS.latMax - y / S, BOUNDS.lonMin + x / (K * S)];
}

/** Great-circle distance in statute miles. */
export function distanceMiles([lat1, lon1]: LatLon, [lat2, lon2]: LatLon): number {
  const r = Math.PI / 180;
  const a =
    Math.sin(((lat2 - lat1) * r) / 2) ** 2 +
    Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(((lon2 - lon1) * r) / 2) ** 2;
  return 2 * 3958.8 * Math.asin(Math.sqrt(a));
}

/** "42.36° N 71.06° W" */
export function formatCoords([lat, lon]: LatLon): string {
  return `${Math.abs(lat).toFixed(2)}° ${lat >= 0 ? "N" : "S"}  ${Math.abs(lon).toFixed(2)}° ${lon >= 0 ? "E" : "W"}`;
}

/*
 * The mainland coast runs north to south with the sea on the left, so land is always on the right.
 * It leaves the frame at the bottom twice (Monomoy, then the Cape's south shore) and re-enters, so it is
 * stored as three open runs; the frame edges between them are land.
 */
const COAST_A: LatLon[] = [
  [42.7, -70.79], [42.69, -70.77], [42.675, -70.745], [42.665, -70.7], [42.678, -70.66], [42.692, -70.63],
  [42.678, -70.598], [42.655, -70.605], [42.648, -70.585], [42.625, -70.605], [42.598, -70.635],
  [42.58, -70.665], [42.605, -70.668], [42.598, -70.69], [42.575, -70.72], [42.572, -70.765],
  [42.555, -70.805], [42.545, -70.848], [42.535, -70.873], [42.515, -70.885], [42.505, -70.852],
  [42.497, -70.836], [42.488, -70.857], [42.472, -70.895], [42.457, -70.925], [42.436, -70.917],
  [42.428, -70.897], [42.419, -70.908], [42.425, -70.928], [42.443, -70.94], [42.45, -70.955],
  [42.428, -70.968], [42.408, -70.985], [42.383, -70.975], [42.365, -70.965], [42.348, -70.953],
  [42.355, -70.975], [42.36, -70.995], [42.355, -71.012], [42.366, -71.038], [42.385, -71.047],
  [42.373, -71.056], [42.368, -71.06], [42.364, -71.05], [42.358, -71.048], [42.352, -71.04],
  [42.338, -71.012], [42.331, -71.022], [42.326, -71.04], [42.316, -71.032], [42.309, -71.046],
  [42.29, -71.04], [42.304, -71.006], [42.288, -71.01], [42.268, -71.008], [42.25, -70.98],
  [42.245, -70.95], [42.25, -70.89], [42.27, -70.9], [42.297, -70.912], [42.306, -70.925],
  [42.301, -70.9], [42.285, -70.872], [42.265, -70.855], [42.248, -70.8], [42.215, -70.745],
  [42.198, -70.72], [42.165, -70.705], [42.125, -70.685], [42.085, -70.64], [42.07, -70.646],
  [42.035, -70.636], [42.002, -70.6], [41.992, -70.618], [42.025, -70.66], [41.99, -70.69],
  [41.96, -70.668], [41.945, -70.645], [41.972, -70.618], [41.938, -70.622], [41.926, -70.541],
  [41.88, -70.54], [41.838, -70.53], [41.79, -70.518], [41.774, -70.502], [41.763, -70.47],
  [41.748, -70.4], [41.738, -70.33], [41.728, -70.272], [41.712, -70.295], [41.71, -70.25],
  [41.74, -70.17], [41.765, -70.08], [41.785, -70.02], [41.81, -69.995], [41.89, -70.01],
  [41.925, -70.04], [41.905, -70.07], [41.95, -70.075], [42.0, -70.085], [42.035, -70.11],
  [42.05, -70.16], [42.05, -70.19], [42.04, -70.2], [42.033, -70.18], [42.032, -70.168],
  [42.022, -70.192], [42.033, -70.215], [42.05, -70.23], [42.064, -70.244], [42.078, -70.205],
  [42.075, -70.14], [42.06, -70.09], [42.035, -70.058], [41.99, -70.025], [41.94, -69.99],
  [41.88, -69.962], [41.82, -69.945], [41.76, -69.935], [41.7, -69.93], [41.672, -69.94],
  [41.655, -69.958], [41.64, -69.962],
];
const COAST_B: LatLon[] = [
  [41.64, -69.975], [41.66, -69.985], [41.668, -70.01], [41.665, -70.08], [41.655, -70.13],
  [41.645, -70.175], [41.64, -70.195],
];
const COAST_C: LatLon[] = [
  [41.64, -70.628], [41.68, -70.618], [41.712, -70.612], [41.742, -70.62], [41.748, -70.65],
  [41.762, -70.69], [41.758, -70.72], [41.72, -70.745], [41.7, -70.765], [41.668, -70.795],
  [41.652, -70.815], [41.64, -70.835],
];
/** Boston Harbor's Long Island and Peddocks, closed rings. */
const ISLANDS: LatLon[][] = [
  [[42.329, -70.978], [42.322, -70.958], [42.313, -70.948], [42.317, -70.966]],
  [[42.304, -70.948], [42.299, -70.931], [42.293, -70.936], [42.297, -70.948]],
];
/** Rivers and the canal, drawn in water over the land. */
export const RIVERS: LatLon[][] = [
  // Charles, from its mouth past the Esplanade, Cambridge and Watertown to Waltham, then south.
  [
    [42.368, -71.06], [42.362, -71.075], [42.355, -71.088], [42.352, -71.112], [42.364, -71.125],
    [42.37, -71.14], [42.365, -71.17], [42.362, -71.2], [42.372, -71.235], [42.345, -71.25],
    [42.315, -71.225], [42.275, -71.205], [42.255, -71.175], [42.245, -71.23], [42.215, -71.29],
    [42.18, -71.33], [42.155, -71.38],
  ],
  // Cape Cod Canal.
  [[41.774, -70.502], [41.77, -70.54], [41.755, -70.59], [41.742, -70.62]],
];

const pt = (p: LatLon) => project(p).map((v) => v.toFixed(1)).join(" ");
const run = (pts: LatLon[]) => pts.map((p, i) => `${i ? "L" : "M"}${pt(p)}`).join("");

/** Coastlines only (no frame edges), as open subpaths: what the water contours are measured from. */
export const COAST_PATH = [COAST_A, COAST_B, COAST_C, ...ISLANDS.map((r) => [...r, r[0]])].map(run).join("");

/** Filled land: the coast runs joined along the frame's land edges, plus the islands. */
export const LAND_PATH = (() => {
  const { latMin, latMax, lonMin } = BOUNDS;
  const mainland = [...COAST_A, ...COAST_B, ...COAST_C, [latMin, lonMin], [latMax, lonMin]] as LatLon[];
  return [mainland, ...ISLANDS].map((r) => `${run(r)}Z`).join("");
})();

export const RIVER_PATHS = RIVERS.map(run);
