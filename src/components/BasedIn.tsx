"use client";

import { useId, useRef, type PointerEvent } from "react";
import {
  BOSTON,
  COAST_PATH,
  LAND_PATH,
  MAP_H,
  MAP_W,
  RIVER_PATHS,
  distanceMiles,
  formatCoords,
  project,
  unproject,
} from "@/lib/locator";

/** Water contours: iso-distance lines from the coast, like the terrain's, fading out to sea. */
const GAP = 6.5;
const LINE = 1.1;
const LEVELS = Array.from({ length: 11 }, (_, i) => 11 - i); // far to near, so nearer rings paint over
const [BX, BY] = project(BOSTON);
const HOME = formatCoords(BOSTON);

const pct = (v: number, of: number) => `${((v / of) * 100).toFixed(2)}%`;

/** About's "Based in": a small Massachusetts Bay locator. Pointing at the map reads out that spot's
 *  coordinates and its distance from Boston; the text beside it is the plain-text equivalent. */
export default function BasedIn() {
  const coastId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const coordsRef = useRef<HTMLSpanElement>(null);
  const distRef = useRef<HTMLSpanElement>(null);
  const tetherRef = useRef<SVGLineElement>(null);
  const reticleRef = useRef<SVGGElement>(null);
  const resetTimer = useRef<number | undefined>(undefined);

  const track = (e: PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    window.clearTimeout(resetTimer.current);
    const r = svg.getBoundingClientRect();
    const x = Math.min(Math.max(((e.clientX - r.left) / r.width) * MAP_W, 0), MAP_W);
    const y = Math.min(Math.max(((e.clientY - r.top) / r.height) * MAP_H, 0), MAP_H);
    const here = unproject(x, y);
    const miles = distanceMiles(BOSTON, here);
    rootRef.current?.setAttribute("data-active", "");
    reticleRef.current?.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    tetherRef.current?.setAttribute("x2", x.toFixed(1));
    tetherRef.current?.setAttribute("y2", y.toFixed(1));
    if (coordsRef.current) coordsRef.current.textContent = formatCoords(here);
    if (distRef.current) distRef.current.textContent = miles < 1 ? "Right here" : `${Math.round(miles)} mi from Boston`;
  };

  const reset = () => {
    window.clearTimeout(resetTimer.current);
    rootRef.current?.removeAttribute("data-active");
    if (coordsRef.current) coordsRef.current.textContent = HOME;
  };

  // A tap leaves the readout up for a moment; a mouse resets as soon as it leaves.
  const release = (e: PointerEvent<SVGSVGElement>) => {
    if (e.pointerType === "mouse") return;
    window.clearTimeout(resetTimer.current);
    resetTimer.current = window.setTimeout(reset, 1600);
  };

  return (
    <div className="based" ref={rootRef}>
      <div className="based-text">
        <p className="label">Based in</p>
        <p className="based-city">Boston, MA</p>
        <p className="based-readout">
          <span ref={coordsRef}>{HOME}</span>
          <span className="based-dist" aria-hidden="true">
            <span className="based-hint">
              <span className="based-hint-fine">Hover</span>
              <span className="based-hint-coarse">Tap</span> the map
            </span>
            <span ref={distRef} className="based-dist-value" />
          </span>
        </p>
      </div>

      <div className="based-map">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${MAP_W} ${MAP_H}`}
          role="img"
          aria-label="Map of Massachusetts Bay, from Cape Ann to Cape Cod, with Boston marked"
          onPointerMove={track}
          onPointerDown={track}
          onPointerUp={release}
          onPointerLeave={reset}
          onPointerCancel={reset}
        >
          <defs>
            <path id={coastId} d={COAST_PATH} />
          </defs>
          <rect className="map-water" width={MAP_W} height={MAP_H} />
          <g className="map-contours" fill="none" strokeLinejoin="round">
            {LEVELS.map((n) => {
              const major = n % 5 === 0;
              const w = major ? LINE * 1.5 : LINE;
              return (
                <g key={n}>
                  <use
                    href={`#${coastId}`}
                    className="map-contour"
                    strokeWidth={2 * n * GAP + w}
                    strokeOpacity={(major ? 1 : 0.6) * (1 - (n - 1) / 13)}
                  />
                  <use href={`#${coastId}`} className="map-erase" strokeWidth={2 * n * GAP - w} />
                </g>
              );
            })}
          </g>
          <path className="map-land" d={LAND_PATH} />
          {RIVER_PATHS.map((d) => (
            <path key={d} className="map-river" d={d} />
          ))}
          <use href={`#${coastId}`} className="map-coast" />

          <line ref={tetherRef} className="map-tether" x1={BX} y1={BY} x2={BX} y2={BY} />
          <g ref={reticleRef} className="map-reticle">
            <circle r="5" />
            <path d="M-9 0h5M4 0h5M0 -9v5M0 4v5" />
          </g>
          <g transform={`translate(${BX.toFixed(1)} ${BY.toFixed(1)})`}>
            <circle className="map-pulse" r="4" />
            <circle className="map-dot" r="3.4" />
          </g>
        </svg>
        <span className="map-label map-label-city" style={{ left: pct(BX, MAP_W), top: pct(BY, MAP_H) }} aria-hidden="true">
          Boston
        </span>
        <span className="map-label map-label-sea" aria-hidden="true">
          Mass. Bay
        </span>
        <span className="map-label map-label-cape" aria-hidden="true">
          Cape Cod
        </span>
      </div>
    </div>
  );
}
