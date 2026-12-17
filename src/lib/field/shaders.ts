import { MAX_PEAKS, TERRAIN_GLSL } from "./terrain";
import { FALL_SPAN, FALL_STAGGER } from "./particles";

/** GLSL float literal. */
const f = (n: number): string => (Number.isInteger(n) ? n.toFixed(1) : String(n));

export const PAPER = "#eceef4";
export const INK = "#141a3a";
export const COBALT = "#2447ff";
export const CORAL = "#ff5236";

/**
 * Repel radius (CSS px) and push factor (fraction of the gap to the rim, eased by
 * falloff), then shockwave radius / push (CSS px) / duration (s).
 */
export const REPEL_R = 120;
export const REPEL_PUSH = 0.9;
export const SHOCK_R = 260;
export const SHOCK_PUSH = 46;
export const SHOCK_DUR = 0.6;

/**
 * Points: cloud -> name (uEvidence), name -> ground (uFall), cursor repel and click
 * shockwave in screen space while uFall < .05. `position` holds the cloud xyz.
 */
export const POINTS_VERT = /* glsl */ `
${TERRAIN_GLSL}
attribute vec3 aName;
attribute vec2 aGround;
attribute float aSeed;
uniform float uEvidence;
uniform float uFall;
uniform vec3 uMouse;   // ndc xy, z = strength 0..1
uniform vec3 uShock;   // ndc xy, z = start time (uTime)
uniform vec2 uRes;     // css px
uniform float uDpr;
uniform vec3 uInk;
uniform vec3 uCobalt;
varying vec3 vCol;

void main() {
  float e = smoothstep(0.0, 1.0, uEvidence);
  vec3 p = mix(position, aName, e);
  float wob = (1.0 - e) * 0.9 + 0.05;
  float ph = aSeed * 6.2831;
  p.xy += vec2(cos(uTime * 0.9 + ph), sin(uTime * 1.1 + ph)) * 0.06 * wob;

  float t = clamp((uFall - aSeed * ${f(FALL_STAGGER)}) / ${f(FALL_SPAN)}, 0.0, 1.0);
  float hz = 1.0 - (1.0 - t) * (1.0 - t);
  vec2 xz = mix(p.xz, aGround, hz);
  float y = mix(p.y, H(aGround) + 0.03, t * t)
          + 0.12 * abs(sin(t * 9.4)) * (1.0 - t) * step(0.85, t);
  vec4 mv = modelViewMatrix * vec4(xz.x, y, xz.y, 1.0);
  vec4 clip = projectionMatrix * mv;

  // Screen-space displacement (hero only).
  float hero = 1.0 - smoothstep(0.0, 0.05, uFall);
  vec2 ndc = clip.xy / clip.w;
  vec2 px = ndc * uRes * 0.5;
  vec2 disp = vec2(0.0);
  vec2 dm = px - uMouse.xy * uRes * 0.5;
  float dmL = length(dm);
  if (dmL > 0.5 && dmL < ${f(REPEL_R)}) {
    float k = 1.0 - dmL / ${f(REPEL_R)};
    disp += dm / dmL * (${f(REPEL_R)} - dmL) * k * ${f(REPEL_PUSH)} * uMouse.z;
  }
  float age = (uTime - uShock.z) / ${f(SHOCK_DUR)};
  if (age >= 0.0 && age < 1.0) {
    vec2 ds = px - uShock.xy * uRes * 0.5;
    float dsL = length(ds) + 1.0;
    float k = max(0.0, 1.0 - dsL / ${f(SHOCK_R)});
    disp += ds / dsL * k * sin(3.14159 * age) * (1.0 - age) * ${f(SHOCK_PUSH)};
  }
  disp *= hero;
  clip.xy += disp / (uRes * 0.5) * clip.w;
  gl_Position = clip;

  float falling = 4.0 * t * (1.0 - t);
  float intro = 4.0 * e * (1.0 - e) * step(0.45, aSeed);
  float moving = clamp(max(max(falling * 1.4, intro), length(disp) / 10.0), 0.0, 1.0);
  vCol = mix(uInk, uCobalt, moving);
  float persp = clamp(12.0 / -mv.z, 0.6, 1.6);
  gl_PointSize = mix(2.0, 2.7, moving) * uDpr * persp;
}
`;

export const POINTS_FRAG = /* glsl */ `
uniform float uDim;
varying vec3 vCol;
void main() {
  // Round, soft-edged points: discard outside the inscribed circle, fade the rim.
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float a = 1.0 - smoothstep(0.28, 0.5, d);
  gl_FragColor = vec4(vCol, (1.0 - uDim) * a);
  #include <colorspace_fragment>
}
`;

/** Terrain: L's displaced plane. */
export const TERRAIN_VERT = /* glsl */ `
${TERRAIN_GLSL}
varying float vH;
varying vec2 vP;
void main() {
  vec3 pos = position;
  float h = H(pos.xz);
  pos.y = h;
  vH = h;
  vP = pos.xz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
`;

/** L's contour fragment; contours fade in with uLand, everything fades with uDim. */
export const TERRAIN_FRAG = /* glsl */ `
uniform vec4 uPeaks[${MAX_PEAKS}];
uniform vec3 uPaper;
uniform vec3 uInk;
uniform vec3 uCoral;
uniform float uSel;
uniform float uLand;
uniform float uDim;
varying float vH;
varying vec2 vP;

float lines(float v) {
  float w = fwidth(v);
  return 1.0 - clamp(abs(fract(v - 0.5) - 0.5) / (w * 1.1), 0.0, 1.0);
}

void main() {
  float minor = lines(vH * 4.5);
  float major = lines(vH * 4.5 / 5.0);
  float fade = smoothstep(7.4, 4.9, length(vP));
  // Selected peak by direct index (GLSL ES 3.00 allows dynamic uniform-array indexing).
  float sel = 0.0;
  if (uSel >= 0.0 && uSel < ${f(MAX_PEAKS)}) {
    vec4 pk = uPeaks[int(uSel + 0.5)];
    if (pk.w > 0.0) {
      sel = 1.0 - smoothstep(pk.w * 1.1, pk.w * 2.2, length(vP - pk.xy));
    }
  }
  vec3 base = mix(uPaper, mix(uPaper, vec3(0.86, 0.88, 0.97), 0.9), smoothstep(0.0, 2.6, vH));
  vec3 col = base;
  col = mix(col, mix(uInk, uCoral, sel), minor * mix(0.28, 0.6, sel));
  col = mix(col, mix(uInk, uCoral, sel), major * 0.85);
  col = mix(uPaper, col, fade * uLand * (1.0 - uDim));
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}
`;
