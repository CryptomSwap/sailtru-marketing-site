# AGENTS.md

## Blender modelling

Blender modelling runs headless via `node scripts/run-blender-model.mjs`. It runs `scripts/build-sailtru-boat-blender.py` and exports a web-ready `.glb` to `public/models/journey/sailtru-logo-boat.glb` (plus an editable `.blend` next to it and a preview render in `artifacts/renders/`). Generated outputs are not committed.

`scripts/blender-locator.mjs` finds Blender: `BLENDER_PATH` first, then the newest Windows install under `C:\Program Files\Blender Foundation`, then the same install seen from WSL at `/mnt/c/Program Files/Blender Foundation/*/blender.exe`, then `blender` on PATH. Under WSL, paths passed to `blender.exe` are translated with `wslpath -w`.

## Homepage: the 3D harbor is the canonical track

The homepage (`src/app/[locale]/page.tsx`) is built on the React Three Fiber 3D harbor scene (`src/components/harbor/three/harbor-scene.tsx`, loaded lazily by `src/components/harbor/harbor-story.tsx`). Always build on that scene. Do not restart from the 2D SVG harbor or from older prototypes. `/[locale]/preview/harbor-3d` (noindex) is the isolated review route for the same scene.

- The 2D SVG harbor (`src/components/harbor/harbor-world.tsx`) is kept only as the fallback for `prefers-reduced-motion`, no WebGL2, WebGL context loss, asset-load failure and render errors. It is server-rendered first so there is no layout shift; the stage exposes `data-harbor3d="loading|ready|fallback|error"`. Do not extend it with features the 3D scene does not have.
- One progression: `StoryCues` in `story-model.ts` gives every supporting line a cue; the narrative cards (one headline, one active line), demonstration cards, context labels/badges and scene actions all derive from it, so reverse scroll, jumps and resizes land on the same state. Narrative cards live in one sticky deck and cross-fade; demonstration cards reserve their space before content appears. Provider logos are verbatim files in `public/images/providers/` (sources in `docs/harbor-3d-v2/logo-sources.md`).
- One loop and one camera owner: `HarborStory`'s requestAnimationFrame loop owns scroll smoothing and calls `stage.frame()` (the canvas uses `frameloop="never"`). Scroll picks camera viewpoints (`CameraRig3D` / `HarborLayout3D` in `story-model.ts`), the pointer adds a smoothed, restrained offset on top, and an ambient clock drives bobbing boats, the background boats' slow drift, water, gulls, clouds and the turning lighthouse lamp. The stops sit `StoryPath.SPREAD` apart from how they were composed (each stop's own composition unchanged), in the 3D harbor and the SVG fallback alike. Text, reports and controls stay crisp HTML overlays; leaders and tags follow projected 3D anchors. On phones the stacked layout keeps normal document flow: a live opening view plus a 3D still per chapter.
- 3D props (boats and hulls, buoy, lighthouse, crane, workshop and houses, docks/jetty/bollards, rocks, islets, palms, clouds, gulls) are Blender-modelled `.glb` files under `public/models/harbor/`, made through the Blender pipeline above: `node scripts/run-blender-harbor-assets.mjs` regenerates the harbor set (`scripts/build-harbor-assets-blender.py`), `node scripts/run-blender-model.mjs` the detailed SailTru boat. They are Draco-compressed and loaded with drei `useGLTF` and the self-hosted decoder in `public/draco/` (no CDN). Prefer improving a Blender model over adding box/cylinder primitives in code. Keep each GLB well under 400 KB and the set small; commit the `.glb` files, not `.blend` files or renders (`artifacts/`).
- Look: warm ivory paper, charcoal ink outlines (inverted hulls), toon shading, soft fog and a subtle paper grain; cards use a 1.5px ink outline and hard offset shadows (narrative 14px/8px, demonstration 14px/6px, context labels 10px/4px), no soft floating shadows or glass. Cobalt only for active elements: SailTru's boat, the active finding (F01), the route, the active crane hook, the shipped change and the primary action. Metaphors stay fixed: cobalt boat = SailTru's investigation and delivery journey, the town and quay = the client's business, neutral provider boats with platform badges = the search and AI platforms being examined (never doing SailTru's work), buoys = investigation areas or findings, report = priorities, route = the recommended next action, shipyard (crane, workshop) = implementation. The palette lives in `src/components/harbor/harbor-theme.ts` (`HarborTheme`) and the matching CSS custom properties on `.harbor` in `harbor.css`.
- The cobalt above-the-fold hero (`src/components/sections/home-v2/home-hero.tsx` and the home-v2 styles) opens the homepage inside HarborStory. Its entrance (`CobaltArrival` in `story-model.ts`, 240svh) uses the existing scroll/frame loop and the same Blender ship: with the first scroll SailTru's boat comes in over the bottom-left corner close to the viewer, seen from astern (stern and a little of its starboard side) from a low, wide arrival camera (`CameraRig3D.ARRIVAL`), drawn from the harbor camera on a transparent overlay canvas inside the hero. It sails away into a hole that opens in the cobalt ahead of it, while the camera rises into the opening view, and comes to rest at the opening stop, where the story path continues as one curve (`entryAt(1)` = `boatAt(0)`). In HE the whole stage is mirrored, so it comes in over the bottom-right. Desktop cinematic stage only; phones and reduced motion keep the stacked layout. Keep the card dissolve, reverse-scroll behavior, and stacked mobile/reduced-motion fallback.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
