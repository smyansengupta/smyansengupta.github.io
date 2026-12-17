# Sampler → Landscape Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the "working paper" site with a single scroll story. The hero's particle name (mockup J) dissolves on scroll and falls onto the 3D contour terrain (mockup L), and that terrain becomes the interactive projects explorer. The experience list merges the current site with the resume.

**Architecture:** One fixed, full-viewport three.js canvas sits behind the DOM and draws two things: a `THREE.Points` particle system and the terrain mesh. Each particle carries three positions as attributes: cloud (prior), name (posterior) and ground (a spot on the terrain). The vertex shader blends between them using uniforms (`uEvidence`, `uFall`) that GSAP ScrollTrigger scrubs. The terrain height function lives once in TypeScript and is emitted as GLSL from the same constants, so DOM pins, tests and the shader all agree.

**Tech Stack:** Next.js 15 (App Router), React 19, TypeScript, Tailwind 4 + `globals.css`, three ^0.160, gsap ^3.12 (+ ScrollTrigger) with `@gsap/react`, vitest for pure-logic tests.

**Spec:** The Design section below. It was settled in chat: combine J and L, particles fall onto the hills on scroll, and experiences = current site ∪ resume/LinkedIn. Source mockups: `mockups/j-sampler.html` and `mockups/l-landscape.html`.

## Design (the spec)

**Page order:**
1. **Hero** (100vh): a particle cloud condenses into "Smyan Sengupta" over about 2.2s (evidence 0→1). Over it sit a mono meta line (`Boston, MA · Available May 2027`), a one-line lede, and CTAs (Projects ↓, Resume ↗, LinkedIn ↗). The cursor repels particles and a click sends a shockwave. This part matches J.
2. **Fall** (a pinned stretch of ~150vh, scrubbed): the name loosens, then the particles fall with a per-particle stagger, accelerating like gravity. They land on the terrain with a small damped bounce. Meanwhile the camera dollies from a straight-on hero framing to the terrain overview, and the contour lines fade in as particles land (`uLand`). The About copy and the portrait scroll over the left side during this stretch.
3. **Projects** (pinned, about 100vh plus the explorer): this is L. Every project is a peak. Pins are projected from 3D and clicking one flies the camera to it and opens a card. It also has a bottom pill nav, ←/→/Esc keys and drag-orbit with inertia. The landed particles stay as dust on the hills.
4. **Experience**: a DOM timeline built with the existing `ExperienceItem`. Behind it the canvas dims to 15% opacity and stops interacting.
5. **Tools**: the existing `ToolsSection`.
6. **Contact**: the existing `ContactForm`, then the footer.

**Visual system:** paper `#eceef4`, ink `#141a3a`, accent cobalt `#2447ff` (moving particles and links), highlight coral `#ff5236` (the selected peak and the "Present" tag). Type is Inter Tight (800 for the display name, which the particles sample; 400/500 for body) plus IBM Plex Mono for labels. Fraunces and the editorial ornaments (drop cap, "Fig. 1", ∎) go away.

**Experience list (merged, newest first):**
- FuzionX: Software Engineer Co-op
- Pfizer: ML Engineer Co-op
- Northeastern Claude Builder Club: Director of Technology
- Northeastern ACM: Vice Chair
- MedCS Lab: Co-Founder & VP *(current site only)*
- Khoury: TA, Foundations of Data Science *(current site only)*

The bullets come from the current `src/app/page.tsx`, which was already synced to the resume. LinkedIn can't be read without logging in, so any LinkedIn-only role has to come from Smyan (see Open questions).

**Fallbacks:**
- *Reduced motion:* no intro and no fall animation. The name is shown settled, the terrain is shown with particles already landed, and camera moves happen instantly.
- *No WebGL:* a static DOM hero (the name as a plain `h1`) and the project list rendered with the existing `ProjectItem`.
- *Mobile (<768px):* 4,000 particles, DPR capped at 1.5, no drag-orbit (touch scrolls the page), tapping a pin opens the card as a bottom sheet.

**Cut (YAGNI):** J's evidence slider and pills, K's ⌘K palette, and any smooth-scroll library (native scroll only).

## Global Constraints

- No commits or pushes unless Smyan asks. Each task ends with a **checkpoint** (tsc + lint + tests green). Work on a new branch `redesign/sampler-landscape` cut from `redesign/working-paper`, so the uncommitted resume sync carries over.
- LinkedIn URL is exactly `https://www.linkedin.com/in/smyan-sengupta`. The resume link stays `/Smyan_Sengupta_Resume_2026.pdf`.
- Graduation/availability copy is exactly "Available May 2027". Never "'26" or "new-grad".
- Particle count is at most 9,000 on desktop and 4,000 under 768px. DPR is at most 2 on desktop and 1.5 on mobile.
- Do not copy any existing website 1:1.
- `prefers-reduced-motion: reduce` must take every animated path to its end state.
- All content (name, projects, experience, contact) must be in the DOM as text for screen readers and SEO. The canvas is `aria-hidden`.
- Three.js and GSAP load only in client components. The canvas component is `next/dynamic` with `ssr: false`.

## Review Focus

1. **Fonts not loaded when the name is sampled.** The particles would trace a fallback font. Expected: await `document.fonts.load('800 200px "Inter Tight"')` before sampling. Covered in Task 4, step 4.
2. **Jumping via a nav link or the browser restoring scroll mid-page.** Expected: the uniforms match the scroll position (derived from ScrollTrigger progress, never accumulated deltas). Covered in Task 5, step 3.
3. **Resize or phone rotation after landing.** Expected: the name is resampled, ground positions and particle count stay stable, and there's no flash back to the cloud. Covered in Task 4, step 5.
4. **React StrictMode double mount in dev.** Expected: one renderer, one rAF loop, and GPU resources disposed on unmount. Covered in Task 4, step 5.
5. **Off-screen or hidden tab.** Expected: the render loop stops when the tab is hidden or the canvas is fully dimmed, then resumes. Covered in Task 7, step 2.

---

## File Structure

| Path | Responsibility |
|---|---|
| `src/data/projects.ts` | Project content and peak params (`x, z, a, g`). Moved out of `page.tsx`. |
| `src/data/experience.ts` | The merged experience list. Moved out of `page.tsx`. |
| `src/lib/field/terrain.ts` | `heightAt()` (TS) and `TERRAIN_GLSL` (the same function as GLSL). |
| `src/lib/field/particles.ts` | Name sampling, capping, cloud/ground generation, `fallProgress()` mirror. |
| `src/lib/field/shaders.ts` | Points and terrain vertex/fragment shader strings. |
| `src/components/field/FieldCanvas.tsx` | three.js scene, render loop, resize, pointer and handle. |
| `src/components/field/FieldScroll.tsx` | ScrollTrigger choreography driving the `FieldHandle`. |
| `src/components/field/ProjectExplorer.tsx` | Pins, card, pill nav, keys and orbit for the projects section. |
| `src/components/field/StaticFallback.tsx` | No-WebGL hero and project list. |
| `src/app/page.tsx` | Section composition only. |
| `src/app/globals.css` | New palette and type. Editorial styles removed. |
| `src/**/*.test.ts` | vitest unit tests next to their modules. |

---

### Task 1: Dependencies, test harness, data modules

**Files:**
- Modify: `package.json` (deps `three`, `gsap`, `@gsap/react`; dev `vitest`, `@types/three`; script `"test": "vitest run"`)
- Create: `vitest.config.ts` (node env, `@/` alias → `src/`)
- Create: `src/data/projects.ts`, `src/data/experience.ts`, `src/data/data.test.ts`
- Modify: `src/app/page.tsx` (import the arrays instead of defining them)

**Interfaces:**
- Produces:
  - `type Project = { title: string; description: string; tech: string[]; link?: { href: string; label: string }; dates: string; peak: { x: number; z: number; a: number; g: number } }`
  - `export const projects: Project[]`
  - `type Role = { title: string; company: string; location: string; duration: string; responsibilities: string[] }`
  - `export const experience: Role[]`

- [ ] **Step 1: Write failing tests** in `src/data/data.test.ts`:
  - `projects has 8 entries, Bananasplit first`
  - `every peak lies within radius 5.2 of the origin`
  - `peaks are at least 2.0 apart in xz`
  - `peak heights a are in [1.2, 3.0]`
  - `experience companies equal, in order: ["FuzionX", "Pfizer", "Northeastern Claude Builder Club", "Northeastern Association for Computing Machinery", "MedCS Lab", "Khoury College of Computer Sciences"]`
  - `no experience entry has empty responsibilities`
- [ ] **Step 2: Run** `npx vitest run src/data`. Expected: FAIL (modules missing).
- [ ] **Step 3: Install deps and create the data modules.** Copy the content verbatim from the current `page.tsx`. Add `dates` and `peak` values to each project, starting from L's six peaks and placing HealthSync and Second Sight in the gaps. Make the peak height `a` larger for more recent or larger projects.
- [ ] **Step 4: Run** `npx vitest run`, `npx tsc --noEmit` and `npx eslint src`. Expected: all pass, and the dev page renders unchanged.
- [ ] **Step 5: Checkpoint.**

### Task 2: Terrain height function (TS + GLSL from one source)

**Files:** Create `src/lib/field/terrain.ts`, `src/lib/field/terrain.test.ts`

**Interfaces:**
- Consumes: `Project['peak']`
- Produces:
  - `heightAt(x: number, z: number, peaks: Peak[], t?: number): number`
  - `export const TERRAIN_GLSL: string`, which defines `float H(vec2 p)` using `uniform vec4 uPeaks[8]; uniform float uTime;`
  - `export const MAX_PEAKS = 8`

- [ ] **Step 1: Write failing tests:**
  - `heightAt at a lone peak centre ≈ a (±0.25 for waves)`
  - `heightAt 4g away from all peaks < 0.3`
  - `heightAt is deterministic for fixed t`
  - `TERRAIN_GLSL contains "uPeaks[8]" and "float H(vec2 p)"`
- [ ] **Step 2: Run** the tests. Expected: FAIL.
- [ ] **Step 3: Implement.** Port L's `H()`: a sum of Gaussians `a·exp(-|d|²/2g²)` plus the waves `0.16·sin(.9x+.35t)·sin(.8z−.28t) + 0.07·sin(2.1x+1.7z+.5t)`. Leave out the cursor bump, which stays shader-only. Use the wave coefficients as shared constants that are interpolated into the GLSL string.
- [ ] **Step 4: Run** the tests. Expected: PASS.
- [ ] **Step 5: Checkpoint.**

### Task 3: Particle attribute builder

**Files:** Create `src/lib/field/particles.ts`, `src/lib/field/particles.test.ts`

**Interfaces:**
- Produces:
  - `capPoints(pts: [number, number][], max: number, rand: () => number): [number, number][]`
  - `sampleName(text: [string, string], w: number, h: number, font: string): [number, number][]`. Browser only; it uses an offscreen canvas exactly as J's `targets()` does.
  - `groundPoints(n: number, radius: number, rand: () => number): Float32Array` (xz pairs, uniform over the disk)
  - `cloudPoints(n: number, rand: () => number): Float32Array` (xyz, J's prior distribution, in world units)
  - `fallProgress(uFall: number, seed: number): number`, which mirrors the shader: `clamp((uFall − seed·0.35)/0.65, 0, 1)`
  - `mulberry32(seed: number): () => number`

- [ ] **Step 1: Write failing tests:**
  - `capPoints returns ≤ max and keeps all when under max`
  - `groundPoints all within radius 6.2`
  - `fallProgress(0, s) = 0 and fallProgress(1, s) = 1 for s in [0,1]`
  - `fallProgress is monotonic in uFall`
  - `seed 0 lands before seed 1`
  - `mulberry32 is deterministic`
- [ ] **Step 2: Run** the tests. Expected: FAIL.
- [ ] **Step 3: Implement.** The step size in `sampleName` is `Math.max(3, Math.round(fs/62))`, as in J.
- [ ] **Step 4: Run** the tests. Expected: PASS.
- [ ] **Step 5: Checkpoint.**

### Task 4: FieldCanvas: scene, shaders, hero intro, pointer

**Files:** Create `src/lib/field/shaders.ts` and `src/components/field/FieldCanvas.tsx`. Mount it temporarily in `page.tsx` behind the existing hero.

**Interfaces:**
- Consumes: Tasks 1–3.
- Produces: `type FieldHandle = { uniforms: { uEvidence, uFall, uLand, uDim, uSel, uMouse, uTime }; cam: { th, ph, r, tx, ty, tz }; peakScreen(i: number): { x: number; y: number; visible: boolean }; setOrbitEnabled(on: boolean): void }`. It's exposed through `onReady(handle)`. `FieldCanvas` props are `{ onReady: (h: FieldHandle) => void; onWebGLFail: () => void }`.

Shader decisions:
- Points vertex: `p = mix(aCloud, aName, smoothstep(0,1,uEvidence))`.
- Fall: `t = fallProgress`. Horizontal is `mix(p.xz, aGround, 1−(1−t)²)`. Vertical is `mix(p.y, H(aGround), t*t)` plus a bounce of `0.12·|sin(t·9.4)|·(1−t)·step(.85,t)`.
- Cursor repulsion happens in clip space and only while `uFall < .05`.
- Point colour: cobalt while moving fast (screen-space velocity derived from `t` change), ink when settled.
- Terrain: L's fragment shader with `alpha = uLand` for the contour lines and `1−uDim` overall.
- `aName` is produced by unprojecting the sampled screen points onto the plane `z = 0` in front of the hero camera.

- [ ] **Step 1: Build the scene.** Use one `WebGLRenderer` (try/catch → `onWebGLFail`), a 240×240 terrain plane, and the Points. Camera state uses L's spherical coordinates, and the hero framing is `{ph: 0, r: 12, ty: 3}`.
- [ ] **Step 2: Intro.** On ready, run `gsap.to(uEvidence, {value: 1, duration: 2.2, ease: 'expo.out'})`. Under reduced motion, set it to 1 immediately.
- [ ] **Step 3: Pointer input.** Repel on pointermove and run a 600ms shockwave on click via a `uShock` vec3 (xy, start time).
- [ ] **Step 4: Fonts.** Call `await document.fonts.load('800 200px "Inter Tight"')` before `sampleName`, and add Inter Tight to `layout.tsx` via `next/font`.
- [ ] **Step 5: Resize and cleanup.** On resize, resample `aName` only (debounced 150ms) and update the buffer attribute in place. On unmount, cancel rAF and dispose geometry, materials and the renderer. It must be safe under StrictMode's double mount: verify there is exactly one `canvas` in the DOM after hot reload.
- [ ] **Step 6: Verify** in the `next-dev` preview. The name condenses with no console errors. In the console, setting `uFall = 1` shows particles resting on hills. `preview_eval`: `document.querySelectorAll('canvas').length === 1`.
- [ ] **Step 7: Checkpoint.**

### Task 5: Scroll choreography (the fall)

**Files:** Create `src/components/field/FieldScroll.tsx`. Modify `page.tsx`: add a `#fall` section (150vh) holding the About copy and portrait.

**Interfaces:** Consumes `FieldHandle`. Produces nothing new.

- [ ] **Step 1: Timeline.** Create one `gsap.timeline` with `ScrollTrigger({trigger: '#fall', start: 'top top', end: 'bottom bottom', scrub: 0.6})`. It runs these tweens:
  - `uFall` 0→1 over 0–0.75
  - `uLand` 0→1 over 0.45–0.9
  - camera from the hero framing to the overview `{th: .55, ph: .95, r: 15, tx: 0, ty: .4, tz: 0}` over 0–1
  - the hero DOM fading out over 0–0.15
- [ ] **Step 2: Hand-off triggers.** A second trigger on `#experience` tweens `uDim` 0→0.85 and calls `setOrbitEnabled(false)`. Reduced motion skips scrub, and the uniforms follow section visibility instead.
- [ ] **Step 3: Verify the jump case.** Load `/#projects` directly and confirm `uFall === 1` and `uLand === 1` right after `ScrollTrigger.refresh()`. Scroll back to the top and confirm the name reforms (`uFall === 0`).
- [ ] **Step 4: Verify in the preview** at 25%, 50% and 100% through `#fall` with screenshots: particles are mid-air, then landing, then landed with contours.
- [ ] **Step 5: Checkpoint.**

### Task 6: Project explorer on the terrain

**Files:** Create `src/components/field/ProjectExplorer.tsx`. Modify `page.tsx` so the `#projects` section uses it. Keep an `sr-only` list of projects.

**Interfaces:** Consumes `FieldHandle.peakScreen` and `cam`, plus `projects`.

- [ ] **Step 1: Pins.** Pins are DOM buttons positioned every frame from `peakScreen(i)`, hidden when `!visible` or when `#projects` is not in view.
- [ ] **Step 2: Focus.** `focus(i)` tweens `cam` to `{tx: x·.8, ty: a·.3, tz: z·.8, r: 8.5, ph: .78}` (1.1s, `expo.out`), sets `uSel`, and opens the card with dates, title, tech and bullets. `overview()` reverses it. The pill nav and ←/→/Esc work only while `#projects` is in view.
- [ ] **Step 3: Drag-orbit with inertia** (L's code), active only inside `#projects` and only for a fine pointer (`matchMedia('(pointer: fine)')`). On touch, the card renders as a bottom sheet.
- [ ] **Step 4: Verify in the preview.** Click a pin and the card shows that project's title. Arrow right moves to the next project. Esc returns to the overview. Check mobile via `preview_resize` set to `mobile`.
- [ ] **Step 5: Checkpoint.**

### Task 7: Page assembly, restyle, fallbacks

**Files:**
- Modify: `src/app/page.tsx`, `src/app/globals.css`, `src/app/layout.tsx` (drop Fraunces), `src/components/MobileNavigation.tsx`
- Create: `src/components/field/StaticFallback.tsx`
- Delete if unused afterward: `src/components/PosteriorFigure.tsx`, `src/components/ScrollDownButton.tsx`

- [ ] **Step 1: Compose the sections** in the Design order. Apply the palette and type. Restyle `ExperienceItem`, `ToolsSection`, `ContactForm` and the footer onto the new system, and strip the editorial CSS.
- [ ] **Step 2: Rendering budget.** Pause the loop on `visibilitychange` (hidden) and when `uDim ≥ 0.85` and no scroll has happened for 1s. Resume on scroll or when the tab becomes visible.
- [ ] **Step 3: Fallbacks.** `onWebGLFail` renders `StaticFallback`. Test it by forcing the failure via `?nogl`. Under emulated reduced motion, every section must be readable with no motion.
- [ ] **Step 4: Verify.** Run `npx tsc --noEmit`, `npx eslint src`, `npx vitest run` and `npm run build`; all must be clean. In the preview, check desktop and mobile screenshots of each section, confirm there are no console errors, and confirm all three LinkedIn links equal the constant.
- [ ] **Step 5: Checkpoint.** Report to Smyan with screenshots. Ask before committing.

---

## Open questions for Smyan (don't block Tasks 1–4)

1. Are there LinkedIn roles that aren't on the resume or the current site? I can't read LinkedIn without logging in.
2. Should the high-school entries from the 2023 site (Niskayuna Robowarriors programming lead, IT Helpdesk, volunteering) appear? The plan leaves them out.
