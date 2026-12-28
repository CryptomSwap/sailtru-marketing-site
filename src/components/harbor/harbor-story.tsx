"use client";

import dynamic from "next/dynamic";
import { createPortal } from "react-dom";
import { useLocale, useTranslations } from "next-intl";
import { memo, useCallback, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { RevealHeading } from "@/components/ui/reveal-heading";
import { HomepageScan } from "@/components/sections/home-v2/homepage-scan";
import {
  ForeLayer,
  FarLayer,
  HarborDefs,
  LAYER_DEPTHS,
  MainLayer,
  MidLayer,
  SkyLayer,
  DOCK_SHIFT,
  boatTransform,
  fleetTransform,
  cranePose,
  type LayerName
} from "./harbor-world";
import {
  CobaltArrival,
  DESKTOP_POSES,
  MOBILE_POSES,
  SOURCE_BUOYS,
  CHAPTERS,
  chapterFor,
  STEP_IDS,
  STEP_LENGTH,
  StoryCues,
  SvgReach,
  cameraAt,
  clamp,
  layerTransform,
  projectMain,
  sceneAt,
  sceneForStep,
  storyFromLinear,
  StoryScroll,
  type Beat,
  type SceneState
} from "./story-model";
import type { Harbor3DState, HarborAnchor, HarborFrameInput, HarborStage, ScreenPoint } from "./three/stage-types";
import { WebGLSupport } from "./three/webgl-support";
import { SmoothScroll } from "./smooth-scroll";
import { PlatformNetwork } from "./platform-network";

// Keep the water entry at its original speed. The rest of the scroll
// builds the network while the camera stays submerged.
const NETWORK_TRAVEL = 1.75;
function updateDive(network: HTMLDivElement | null, progress: number) {
  if (!network) return progress;
  const depth = progress * NETWORK_TRAVEL;
  network.style.setProperty("--depth", depth.toFixed(4));
  return Math.min(1, depth);
}

/** The 3D harbor loads on demand, after the page is interactive; the SVG harbor is server-rendered first. */
const HarborScene3D = dynamic(() => import("./three/harbor-scene"), { ssr: false, loading: () => null });

const LAYERS: LayerName[] = ["sky", "far", "mid", "main", "fore"];

/** The illustrated harbor as server-rendered; the loop moves it from there imperatively. */
const INITIAL_SCENE = sceneAt(0, 0);

type OverlaySpec = {
  key: string;
  anchor: HarborAnchor;
  accent?: boolean;
  gap?: Gap;
  /** Opacity on the cinematic stage for a beat and scene. */
  show: (b: Beat, scene: SceneState) => number;
  /** Phone and reduced-motion stills that carry this overlay. */
  stills?: number[];
  /** Stem length in px (a longer stem lifts a label above its neighbours). */
  stem?: number;
};

const GAPS = ["content", "access", "proof"] as const;
type Gap = (typeof GAPS)[number];
const comparing = (b: Beat) => b.step === 1 ? 1 : 0;
const OVERLAYS: OverlaySpec[] = [
  { key: "own", anchor: "boat", accent: true, show: comparing, stills: [1] },
  { key: "leader", anchor: "rival0", show: comparing, stills: [1] },
  { key: "challenger", anchor: "rival1", show: comparing, stills: [1] },
  ...GAPS.map((gap, i): OverlaySpec => ({
    key: gap, gap, anchor: (["source0", "source1", "source2"] as const)[i],
    show: (_, scene) => scene.sources, stills: [2], stem: 22
  })),
  { key: "route", anchor: "marker", show: b => b.step === 3 ? 1 : 0 },
  { key: "lifting", anchor: "crate", show: b => b.step === 4 && b.sub === 0 ? 1 : 0 },
  { key: "published", anchor: "crate", accent: true, show: b => b.step === 4 && b.sub > 0 ? 1 : 0, stills: [4] },
  { key: "ready", anchor: "workshop", accent: true, show: b => b.step === 5 ? 1 : 0 },
];

/** The same anchors in the illustrated (SVG) harbor's main-layer world units. */
const SVG_ANCHORS: Record<HarborAnchor, { x: number; y: number }> = {
  tag0: { x: SOURCE_BUOYS[0].x, y: SOURCE_BUOYS[0].y - 96 },
  tag1: { x: SOURCE_BUOYS[1].x, y: SOURCE_BUOYS[1].y - 96 },
  tag2: { x: SOURCE_BUOYS[2].x, y: SOURCE_BUOYS[2].y - 96 },
  source0: { x: SOURCE_BUOYS[0].x, y: SOURCE_BUOYS[0].y - 96 },
  source1: { x: SOURCE_BUOYS[1].x, y: SOURCE_BUOYS[1].y - 96 },
  source2: { x: SOURCE_BUOYS[2].x, y: SOURCE_BUOYS[2].y - 96 },
  marker: { x: SvgReach.x(2060, SvgReach.EVIDENCE), y: 640 },
  route: { x: SvgReach.x(2700, SvgReach.REPORT) + (SvgReach.shift(SvgReach.SHIPYARD) - SvgReach.shift(SvgReach.REPORT)) * 0.55, y: 822 },
  crate: { x: SvgReach.x(3022, SvgReach.SHIPYARD), y: 700 },
  workshop: { x: SvgReach.x(3594, SvgReach.SHIPYARD), y: 676 },
  boat: { x: SvgReach.x(1100, SvgReach.FIND), y: 414 },
  landfall: { x: 640, y: 720 },
  rival0: { x: SvgReach.x(1735, SvgReach.FIND), y: 480 },
  rival1: { x: SvgReach.x(1405, SvgReach.FIND), y: 508 },
  client: { x: SvgReach.x(3690, SvgReach.SHIPYARD), y: 560 },
  nextBuoy: { x: SvgReach.x(4340, SvgReach.REVIEW), y: 790 }
};

/** Vignette framing (portrait-friendly stills for mobile and reduced motion). */
const VIGNETTE = { w: 600, h: 380 };

type Rect = { left: number; top: number; right: number; bottom: number };

function overlaps(a: Rect, b: Rect, pad = 0) {
  return a.left < b.right + pad && a.right > b.left - pad && a.top < b.bottom + pad && a.bottom > b.top - pad;
}

/** The stage's illustrated harbor. Memoised: a new beat re-renders the story, never these layers (the loop moves them). */
const Layers = memo(function Layers({ scene, maskId, refs }: { scene: SceneState; maskId: string; refs?: (name: LayerName) => (el: SVGGElement | null) => void }) {
  const content: Record<LayerName, ReactNode> = {
    sky: <SkyLayer />,
    far: <FarLayer />,
    mid: <MidLayer />,
    main: <MainLayer scene={scene} routeMaskId={maskId} />,
    fore: <ForeLayer />
  };
  return (
    <>
      {LAYERS.map((name) => (
        <g key={name} data-layer={name} ref={refs?.(name)}>
          {content[name]}
        </g>
      ))}
    </>
  );
});

/** The visible content of one context label or badge. */
function OverlayBody({ spec, text }: { spec: OverlaySpec; text: string }) {
  return (
    <>
      {spec.accent ? <span className="hs-ctx__dot" aria-hidden /> : null}
      {text}
    </>
  );
}

/** A static still of the harbor for one step. Memoised: it depends on the step, the language and the live view only. */
const Vignette = memo(function Vignette({ step, live, texts }: { step: number; live?: ReactNode; texts: Record<string, string> }) {
  const maskId = `hw-route-${useId().replace(/:/g, "")}`;
  const scene = sceneForStep(step);
  const cam = MOBILE_POSES[step];
  const focus = { x: VIGNETTE.w / 2, y: VIGNETTE.h * 0.58 };
  const overlays = OVERLAYS.filter((o) => o.stills?.includes(step));
  return (
    <div className={`hs-vignette hs-vignette--${STEP_IDS[step]}`} data-step={step} aria-hidden>
      <svg viewBox={`0 0 ${VIGNETTE.w} ${VIGNETTE.h}`} preserveAspectRatio="xMidYMid slice" className="hs-vignette__svg">
        {LAYERS.map((name) => {
          const lt = layerTransform(cam, LAYER_DEPTHS[name], focus, { x: 0, y: 0 });
          return (
            <g key={name} transform={`translate(${lt.tx.toFixed(1)} ${lt.ty.toFixed(1)}) scale(${lt.zoom.toFixed(4)})`}>
              {name === "sky" ? <SkyLayer /> : null}
              {name === "far" ? <FarLayer /> : null}
              {name === "mid" ? <MidLayer /> : null}
              {name === "main" ? <MainLayer scene={scene} routeMaskId={maskId} /> : null}
              {name === "fore" ? <ForeLayer /> : null}
            </g>
          );
        })}
      </svg>
      {live}
      {overlays.map((o) => {
        const a = SVG_ANCHORS[o.anchor];
        const p = projectMain(cam, focus, a.x, a.y);
        return (
          <span
            key={o.key}
            data-anchor={o.anchor}
            data-gap={o.gap}
            className={`hs-ctx hs-ctx--label hs-ctx--still${o.accent ? " hs-ctx--accent" : ""}`}
            style={{ "--x": `${(p.x / VIGNETTE.w) * 100}%`, "--y": `${(p.y / VIGNETTE.h) * 100}%` } as CSSProperties}
          >
            {step === 4 ? (
              <>
                <span className="hs-ctx__dot" />
                <span className="hs-lifting">{texts.lifting}</span>
                <span className="hs-published">{texts.published}</span>
              </>
            ) : <OverlayBody spec={o} text={step === 1 ? texts[o.key].split("·").pop()!.trim() : texts[o.key]} />}
          </span>
        );
      })}
    </div>
  );
});

export function HarborStory({ belowHero = false, scene3d = false, hero }: { belowHero?: boolean; scene3d?: boolean; hero?: ReactNode } = {}) {
  const t = useTranslations("harbor");
  const j = useTranslations("harbor.journey");
  const locale = useLocale();
  const rtl = locale === "he";
  const maskId = `hw-route-stage-${useId().replace(/:/g, "")}`;

  const heroRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<Partial<Record<LayerName, SVGGElement | null>>>({});
  const overlayRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const markRefs = useRef<(HTMLElement | null)[]>([]);
  const deckRef = useRef<HTMLDivElement>(null);
  const networkRef = useRef<HTMLDivElement>(null);
  /** The transparent canvas over the cobalt hero that Sailtru's boat sails in on. */
  const [boatCanvas, setBoatCanvas] = useState<HTMLCanvasElement | null>(null);
  const jumpRef = useRef<(index: number, smooth: boolean) => boolean>(() => false);

  const [beat, setBeat] = useState<Beat>({ step: 0, sub: 0 });
  /** Which 3D view is loaded: the sticky stage (desktop) or the phone vignettes. */
  const [load3d, setLoad3d] = useState<"stage" | "vignette" | null>(null);
  /** data-harbor3d is written straight to the stage: it mirrors an external system (WebGL), not React state. */
  const setHarbor3d = useCallback((state: Harbor3DState) => {
    if (stageRef.current) stageRef.current.dataset.harbor3d = state;
    rootRef.current?.toggleAttribute("data-dive", state === "ready" || state === "loading");
  }, []);
  const stage3dRef = useRef<HarborStage | null>(null);

  const kickLoop = useCallback(() => rootRef.current?.dispatchEvent(new Event("harbor:kick")), []);
  const onStage3d = useCallback(
    (stage: HarborStage | null) => {
      stage3dRef.current = stage;
      kickLoop();
    },
    [kickLoop]
  );
  const onReady3d = useCallback(() => setHarbor3d("ready"), [setHarbor3d]);
  const onError3d = useCallback(() => {
    stage3dRef.current = null;
    setLoad3d(null);
    setHarbor3d("error");
    kickLoop();
  }, [kickLoop, setHarbor3d]);

  // Decide whether the 3D harbor may run, then load it once the story is near and the page is idle.
  // With the cobalt hero, wait for idle or first scroll so GLB/shader compile doesn't hitch the dot field.
  useEffect(() => {
    const root = rootRef.current;
    if (!scene3d || !root) return;
    if (WebGLSupport.prefersReducedMotion()) return;
    const mode = () => stageRef.current && getComputedStyle(stageRef.current).display !== "none" ? "stage" : "vignette";
    const cobaltHero = belowHero;
    let idle = 0;
    let begun = false;
    const ric =
      window.requestIdleCallback ??
      ((cb: () => void, opts?: IdleRequestOptions) => window.setTimeout(cb, opts?.timeout ?? 300));
    const cancelRic = window.cancelIdleCallback ?? window.clearTimeout;
    const start = () => {
      if (begun) return;
      begun = true;
      if (WebGLSupport.prefersReducedMotion() || !WebGLSupport.available()) {
        setHarbor3d("fallback");
        return;
      }
      setHarbor3d("loading");
      setLoad3d(mode());
    };
    if (cobaltHero) {
      for (const url of [
        "/models/harbor/sailboat.glb",
        "/models/harbor/boats.glb",
        "/models/harbor/buoy.glb",
        "/models/harbor/lighthouse.glb",
        "/models/harbor/dock.glb",
        "/models/harbor/terrain.glb",
        "/models/harbor/props.glb"
      ]) {
        void fetch(url, { cache: "force-cache" }).catch(() => undefined);
      }
      window.addEventListener("wheel", start, { once: true, passive: true });
      window.addEventListener("pointerdown", start, { once: true, passive: true });
      window.addEventListener("keydown", start, { once: true });
      idle = ric(() => start(), { timeout: 2800 });
      return () => {
        window.removeEventListener("wheel", start);
        window.removeEventListener("pointerdown", start);
        window.removeEventListener("keydown", start);
        cancelRic(idle);
      };
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        idle = ric(() => start(), { timeout: 1200 });
      },
      { rootMargin: mode() === "vignette" ? "200px 0px" : "100% 0px" }
    );
    io.observe(mode() === "vignette" ? root.querySelector(".hs-vignette--opening") ?? root : root);
    return () => {
      io.disconnect();
      cancelRic(idle);
    };
  }, [scene3d, setHarbor3d, belowHero]);

  // Rotation can cross the CSS stage breakpoint. Switch the existing scene
  // between live canvas and vignettes without running two renderers.
  useEffect(() => {
    if (!scene3d) return;
    const layout = matchMedia("(min-width: 960px) and (min-height: 600px)");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const changeLayout = () => {
      if (reduced.matches) {
        setLoad3d(null);
        setHarbor3d("fallback");
      } else if (stageRef.current?.dataset.harbor3d !== "error" && WebGLSupport.available()) {
        setHarbor3d("loading");
        setLoad3d(layout.matches ? "stage" : "vignette");
      }
    };
    layout.addEventListener("change", changeLayout);
    reduced.addEventListener("change", changeLayout);
    return () => {
      layout.removeEventListener("change", changeLayout);
      reduced.removeEventListener("change", changeLayout);
    };
  }, [scene3d, setHarbor3d]);
  // Smooth wheel scrolling for the 3D story page (Lenis on gsap.ticker; off under reduced motion).
  useEffect(() => {
    if (!scene3d) return;
    return SmoothScroll.mount();
  }, [scene3d]);

  const beatRef = useRef<Beat>({ step: 0, sub: 0 });

  const setLayerRef = useCallback(
    (name: LayerName) => (el: SVGGElement | null) => {
      layerRefs.current[name] = el;
    },
    []
  );

  useEffect(() => {
    const root = rootRef.current;
    const heroNode = heroRef.current, deckNode = deckRef.current;
    const stage = stageRef.current;
    if (!root || !stage) return;

    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let anchors: number[] = [];
    let size = { w: 0, h: 0, col: 0 };
    const descent = root.querySelector<HTMLElement>(".hs-descent");
    let diveStart = 0;
    let diveSpan = 0;
    let diveProgress = 0;
    let dive = 0;
    let cinematic = false;
    let uTarget = 0;
    /** The cobalt entrance read from the scroll, and as last painted (with the hole it opens around the boat). */
    let arrivalTarget = hero ? 0 : 1;
    let paintedArrival = -1;
    let paintedOn = false;
    let arrivalStart = 0;
    let arrivalLength = 1;
    let entrancePlayed = false;
    let entranceRunning = false;
    let entranceTimer = 0;

    function finishEntrance() {
      entranceRunning = false;
      window.clearTimeout(entranceTimer);
    }
    function playEntrance() {
      if (!hero || !cinematic || reduceQuery.matches || !anchors.length) return false;
      entrancePlayed = true;
      entranceRunning = true;
      SmoothScroll.scrollTo(anchors[0], { duration: 2.1, lock: true, onComplete: finishEntrance });
      // Native smooth-scroll fallback has no completion callback.
      entranceTimer = window.setTimeout(finishEntrance, 2400);
      return true;
    }
    function cancelEntrance() {
      if (!entranceRunning) return;
      SmoothScroll.scrollTo(window.scrollY, { smooth: false });
      finishEntrance();
    }
    function onEntranceWheel(event: WheelEvent) {
      if (entranceRunning && event.deltaY < 0) cancelEntrance();
    }
    function onEntranceKey(event: KeyboardEvent) {
      if (event.key === "Escape" || event.key === "ArrowUp" || event.key === "PageUp" || event.key === "Home") cancelEntrance();
    }
    const hole = { x: -1, y: -1, paintedX: -1, paintedY: -1, paintedR: -1 };
    // Keep the gradient extent beyond both animated stops. The default
    // farthest-corner size changes as the boat moves across the viewport.
    const maskExtent = CobaltArrival.OPEN_RADIUS + 1;
    const heroParts = {
      copy: heroNode?.querySelector<HTMLElement>(".field-main") ?? null,
      cards: heroNode?.querySelector<HTMLElement>("[data-arrival-services], .hsw__diagram--hero") ?? null
    };
    let uDisp = -1;
    let pointer = { x: 0, y: 0 };
    let pointerTarget = { x: 0, y: 0 };
    let raf = 0;
    let last = 0;
    let inView = true;
    let blockers: Rect[] = [];
    let overlaySizes: { w: number; h: number; stem: number }[] = [];
    const overlayHidden = new Set<number>();
    /** What each overlay last had written, so unchanged styles are never written again. */
    const overlayPainted = OVERLAYS.map(() => ({ opacity: "", transform: "", stem: "" }));
    const placed: Rect[] = [];
    const frameInput: HarborFrameInput = {
      uTarget: 0,
      pointerTarget: { x: 0, y: 0 },
      focusTarget: { x: 0, y: 0 },
      freeWidth: 1,
      ambient: 0
    };
    /** The illustrated harbor's scene, updated in place each frame. */
    const svgScene = sceneAt(0, 0);
    let measureTimer = 0;
    let ambientT = 0;
    /** The next 3D frame jumps straight to its targets (resize, instant jumps). */
    let snapNext = true;

    const q = <T extends Element>(sel: string) => stage.querySelector<T>(sel);
    const nodes = {
      bob: q<SVGGElement>('[data-hw="boat-bob"]'),
      boat: q<SVGGElement>('[data-hw="boat"]'),
      boatCrate: q<SVGGElement>('[data-hw="boat-crate"]'),
      routeMask: q<SVGPathElement>('[data-hw="route-mask"]'),
      routeEnd: q<SVGGElement>('[data-hw="route-end"]'),
      nextRoute: q<SVGPathElement>('[data-hw="next-route"]'),
      nextBuoy: q<SVGGElement>('[data-hw="next-buoy"]'),
      pings: q<SVGGElement>('[data-hw="source-pings"]'),
      marker: q<SVGGElement>('[data-hw="marker-ring"]'),
      fleet: q<SVGGElement>('[data-hw="fleet"]'),
      craneLoad: q<SVGGElement>('[data-hw="crane-load"]'),
      trolley: q<SVGRectElement>('[data-hw="crane-trolley"]'),
      cable: q<SVGLineElement>('[data-hw="crane-cable"]'),
      crate: q<SVGGElement>('[data-hw="crane-crate"]'),
      glow: q<SVGRectElement>('[data-hw="workshop-glow"]'),
      waves: q<SVGGElement>(".hw-waves")
    };

    function measure() {
      const rect = stage!.getBoundingClientRect();
      cinematic = getComputedStyle(stage!).display !== "none";
      const col = root!.querySelector<HTMLElement>(".hs-colmark")?.getBoundingClientRect().width ?? 0;
      size = { w: rect.width, h: rect.height, col };
      const scrollY = window.scrollY;
      const vh = window.innerHeight;
      anchors = markRefs.current.map((el) => {
        if (!el) return 0;
        const r = el.getBoundingClientRect();
        return r.top + scrollY + (r.height - vh) / 2;
      });
      if (anchors.length) anchors[0] = StoryScroll.firstAnchor(anchors[0], root!.getBoundingClientRect().top + scrollY);
      arrivalStart = root!.getBoundingClientRect().top + scrollY;
      arrivalLength = vh * CobaltArrival.LENGTH;
      if (hero && cinematic) anchors[0] = arrivalStart + arrivalLength;
      const run = descent?.getBoundingClientRect();
      diveSpan = run?.height ?? 0;
      diveStart = (run?.top ?? 0) + scrollY - size.h;
      if (!cinematic && dive) paintDive(0);
      measureCards();
    }

    // The last camera stop is unchanged. The extra track starts only once
    // that shot is composed. Use the same scroll sample for the lens and UI.
    function paintDive(value: number) {
      if (value === diveProgress) return;
      diveProgress = value;
      dive = updateDive(networkRef.current, value);
      const fade = clamp(dive / .25, 0, 1);
      const remaining = 1 - fade * fade * (3 - 2 * fade);
      stage!.style.setProperty("--above-water", String(remaining));
      if (deckNode) {
        deckNode.style.opacity = cinematic ? String(remaining) : "";
        deckNode.inert = remaining === 0 || (cinematic && Boolean(hero) && paintedArrival < CobaltArrival.HERO[1]);
      }
    }

    /**
     * Cache the copy and overlay bounds to avoid per-frame layout reads.
     */
    function measureCards() {
      const origin = stage!.getBoundingClientRect();
      const rel = (r: DOMRect) => new DOMRect(r.left - origin.left, r.top - origin.top, r.width, r.height);
      const step = chapterFor(beatRef.current.step);
      blockers = [];
      const narr = deckRef.current?.querySelector<HTMLElement>(`.hs-step[data-step="${step}"] .hs-step__copy`);
      if (narr) {
        const r = rel(narr.getBoundingClientRect());
        blockers.push({ left: r.left, top: r.top, right: r.right + 8, bottom: r.bottom + 8 });
      }
      const header = document.querySelector<HTMLElement>(".hh");
      blockers.push({ left: 0, top: 0, right: size.w, bottom: (header?.getBoundingClientRect().bottom ?? 64) + 4 });
      overlaySizes = OVERLAYS.map((o, i) => {
        const el = overlayRefs.current[i];
        return { w: el?.offsetWidth ?? 0, h: el?.offsetHeight ?? 0, stem: o.stem ?? 16 };
      });
    }

    /** The cobalt entrance from the scroll: 0 at the top of the story, 1 once its track has passed. */
    function arrivalFromScroll() {
      return hero && cinematic ? clamp((window.scrollY - arrivalStart) / arrivalLength, 0, 1) : 1;
    }

    function linearFromScroll() {
      const y = window.scrollY;
      if (!anchors.length) return 0;
      if (y <= anchors[0]) return 0;
      for (let i = 0; i < anchors.length - 1; i += 1) {
        if (y < anchors[i + 1]) {
          const span = Math.max(1, anchors[i + 1] - anchors[i]);
          return i + (y - anchors[i]) / span;
        }
      }
      return anchors.length - 1;
    }

    function focusPoint() {
      const sceneW = size.w - size.col;
      return { x: size.col + sceneW * 0.45, y: size.h * 0.6 };
    }

    function zoomScale() {
      const sceneW = size.w - size.col;
      return clamp(Math.min(sceneW / 900, size.h / 880), 0.68, 1.3);
    }

    // The boat and the light share the open water to the side of the copy.
    // Keep the composition continuous across the chapter boundaries.
    function focusTarget3d() {
      const free = size.w - size.col;
      return { x: size.col + free * 0.44, y: size.h * 0.565, free };
    }

    /**
     * The cobalt entrance as painted: the hero's copy and cards fade, the cobalt
     * opens around the boat and fades, and the opening copy comes in. Styles are
     * written to the elements that show them (never custom properties on the
     * story root, which would restyle the whole story every frame), and only when
     * the entrance or the hole around the boat has moved.
     */
    function updateArrival(a: number) {
      const on = Boolean(hero) && cinematic;
      const arrival = on ? a : 1;
      const heroEl = heroRef.current;
      const deck = deckRef.current;
      if (on !== paintedOn) {
        paintedOn = on;
        paintedArrival = -1;
        hole.paintedR = -1;
        if (!on) {
          // The stacked layout: the hero and the deck are plain page content again.
          for (const el of [heroEl, heroParts.copy, heroParts.cards, deck]) {
            if (!el) continue;
            el.style.opacity = "";
            el.style.transform = "";
            el.style.maskImage = "";
          }
        }
      }
      const E = CobaltArrival;
      const gone = E.HERO[1];
      const arrivalKey = arrival.toFixed(4);
      if (root!.dataset.arrival !== arrivalKey) root!.dataset.arrival = arrivalKey;
      const entranceBusy = String(on && arrival > 0.06 && arrival < gone);
      if (root!.dataset.entranceBusy !== entranceBusy) root!.dataset.entranceBusy = entranceBusy;
      if (on) paintHole(arrival);
      if (arrival === paintedArrival) return;
      paintedArrival = arrival;
      // The opening chapter is already current behind the hero. Start its
      // lettering only when the deck starts to emerge through the dissolve.
      deck?.toggleAttribute("data-story-entered", arrival > E.STORY[0]);
      // The stage can warm up under the hero, but cannot paint until the
      // entrance actually starts. Returning to the top restores that state.
      if (hero) stage!.toggleAttribute("data-revealed", on && arrival > 0);
      if (on) {
        const copy = E.ease(arrival, E.COPY);
        const cards = E.ease(arrival, E.CARDS);
        if (heroParts.copy) {
          heroParts.copy.style.opacity = (1 - copy).toFixed(4);
          heroParts.copy.style.transform = copy > 0 ? `translateY(${(-30 * copy).toFixed(2)}px)` : "";
        }
        if (heroParts.cards) {
          heroParts.cards.style.opacity = (1 - cards).toFixed(4);
          heroParts.cards.style.transform = cards > 0 ? `translateY(${(-45 * cards).toFixed(2)}px)` : "";
        }
        if (heroEl) heroEl.style.opacity = (1 - E.ease(arrival, E.HERO)).toFixed(4);
        if (deck && !dive) deck.style.opacity = E.ease(arrival, E.STORY).toFixed(4);
      }
      // Attributes change only when they flip (a write on the story root restyles all of it).
      const arriving = String(on && arrival < gone);
      if (root!.dataset.arriving !== arriving) root!.dataset.arriving = arriving;
      if (heroEl) {
        const away = on && arrival > E.CARDS[1];
        if (heroEl.inert !== away) {
          heroEl.inert = away;
          heroEl.setAttribute("aria-hidden", String(away));
        }
        // Once the hero is gone its dot field stops drawing.
        const dissolved = on && arrival >= gone;
        if (heroEl.hasAttribute("data-dissolved") !== dissolved) heroEl.toggleAttribute("data-dissolved", dissolved);
      }
      if (deck) deck.inert = on && (arrival < gone || dive >= .25);
    }

    /** The cobalt opens ahead of the boat: a soft-edged hole centred where it comes to rest (a fixed spot without the 3D boat). */
    function paintHole(arrival: number) {
      const heroEl = heroRef.current;
      if (!heroEl) return;
      const r = CobaltArrival.opening(arrival);
      const x = hole.x >= 0 ? hole.x : size.w * 0.23;
      const y = hole.y >= 0 ? hole.y : size.h * 0.68;
      if (r === hole.paintedR && (r === 0 || (Math.abs(x - hole.paintedX) < 0.5 && Math.abs(y - hole.paintedY) < 0.5))) return;
      hole.paintedR = r;
      hole.paintedX = x;
      hole.paintedY = y;
      heroEl.style.maskImage =
        r > 0 ? `radial-gradient(circle ${maskExtent}vmax at ${x.toFixed(1)}px ${y.toFixed(1)}px, transparent ${(r - 8).toFixed(2)}vmax, #000 ${r.toFixed(2)}vmax)` : "";
    }

    /**
     * The 3D harbor: hand the scene this frame's targets; it damps progress,
     * the entrance, pointer, framing and camera in useFrame and reports the
     * damped state, which the copy, cards, overlays and the cobalt hero then follow.
     */
    function render3d(stage3d: HarborStage, dt: number) {
      const target = focusTarget3d();
      const input = frameInput;
      input.uTarget = uTarget;
      input.dive = dive;
      input.arrival = hero ? arrivalTarget : undefined;
      input.pointerTarget.x = pointerTarget.x;
      input.pointerTarget.y = pointerTarget.y;
      input.focusTarget.x = target.x;
      input.focusTarget.y = target.y;
      input.freeWidth = target.free;
      input.ambient = ambientT;
      input.dt = dt;
      input.snap = snapNext;
      const out = stage3d.frame(input);
      snapNext = false;
      uDisp = out.u;
      if (hero && cinematic && out.arrival < CobaltArrival.HERO[1]) {
        // The hole in the cobalt opens where the boat is sailing: the opening stop, as the view moves.
        const p = stage3d.project("landfall");
        if (p) {
          hole.x = rtl ? size.w - p.x : p.x;
          hole.y = p.y;
        }
      }
      updateArrival(out.arrival);
      updateBeat(uDisp);
      drawOverlays(out.scene, (a) => stage3d.project(a));
      return out.settled;
    }

    /** The illustrated harbor (no WebGL): the same progression, damped here. */
    function renderSvg(time: number, dt: number) {
      const k = 1 - Math.exp(-dt * 9);
      if (uDisp < 0) uDisp = uTarget;
      uDisp += (uTarget - uDisp) * k;
      if (Math.abs(uTarget - uDisp) < 0.0004) uDisp = uTarget;
      pointer = {
        x: pointer.x + (pointerTarget.x - pointer.x) * k * 0.6,
        y: pointer.y + (pointerTarget.y - pointer.y) * k * 0.6
      };
      updateBeat(uDisp);
      const ambient = !reduceQuery.matches && (!hero || arrivalTarget > 0.01);
      const s = storyFromLinear(uDisp);
      const scene = sceneAt(s, uDisp, svgScene);
      const baseCam = cameraAt(s, DESKTOP_POSES);
      const cam = { ...baseCam, zoom: baseCam.zoom * zoomScale() };
      const focus = focusPoint();
      const tsec = time / 1000;

      for (const name of LAYERS) {
        const el = layerRefs.current[name];
        if (!el) continue;
        const lt = layerTransform(cam, LAYER_DEPTHS[name], focus, pointer);
        el.setAttribute("transform", `translate(${lt.tx.toFixed(2)} ${lt.ty.toFixed(2)}) scale(${lt.zoom.toFixed(4)})`);
      }

      nodes.boat?.setAttribute("transform", boatTransform(scene));
      if (nodes.bob) {
        const bobY = ambient ? Math.sin(tsec * 1.4) * 3.2 : 0;
        const bobR = ambient ? Math.sin(tsec * 0.9 + 0.6) * 0.9 : 0;
        nodes.bob.setAttribute("transform", `translate(0 ${bobY.toFixed(2)}) rotate(${bobR.toFixed(2)})`);
      }
      if (nodes.waves) nodes.waves.setAttribute("transform", `translate(${ambient ? (Math.sin(tsec * 0.35) * 10).toFixed(2) : 0} 0)`);

      nodes.routeMask?.setAttribute("stroke-dasharray", `${scene.route.toFixed(4)} 2`);
      nodes.routeEnd?.setAttribute("opacity", scene.route > 0.96 ? "1" : "0");
      nodes.nextRoute?.setAttribute("opacity", (scene.nextRoute * 0.75).toFixed(3));
      nodes.nextBuoy?.setAttribute("opacity", scene.nextRoute.toFixed(3));
      nodes.pings?.setAttribute("opacity", scene.sources.toFixed(3));
      nodes.marker?.setAttribute("opacity", scene.marker.toFixed(3));
      nodes.fleet?.setAttribute("transform", fleetTransform(scene));
      nodes.glow?.setAttribute("opacity", scene.workshop.toFixed(3));
      const landed = scene.crane >= 0.999;
      nodes.boatCrate?.setAttribute("opacity", landed ? "1" : "0");
      nodes.craneLoad?.setAttribute("opacity", landed ? "0" : "1");
      const crane = cranePose(scene.crane);
      nodes.trolley?.setAttribute("x", (crane.x + 7).toFixed(1));
      if (nodes.cable) {
        nodes.cable.setAttribute("x1", (crane.x + 22).toFixed(1));
        nodes.cable.setAttribute("x2", (crane.x + 22).toFixed(1));
        nodes.cable.setAttribute("y2", (crane.y - 10).toFixed(1));
      }
      nodes.crate?.setAttribute("transform", `translate(${crane.x.toFixed(1)} ${crane.y.toFixed(1)})`);

      drawOverlays(scene, (a) => {
        if (a === "crate") return projectMain(cam, focus, crane.x + DOCK_SHIFT + 22, crane.y - 26);
        if (a === "boat") return projectMain(cam, focus, scene.boat.x, scene.boat.y - 330);
        return projectMain(cam, focus, SVG_ANCHORS[a].x, SVG_ANCHORS[a].y);
      });
      return uDisp === uTarget && Math.abs(pointer.x - pointerTarget.x) < 0.002 && Math.abs(pointer.y - pointerTarget.y) < 0.002;
    }

    function toScreen(p: { x: number; y: number }) {
      return { x: rtl ? size.w - p.x : p.x, y: p.y };
    }

    /** Write an overlay's styles, skipping any that haven't changed since the last frame. */
    function paintOverlay(i: number, el: HTMLElement, opacity: string, transform?: string, stem?: string) {
      const painted = overlayPainted[i];
      if (painted.opacity !== opacity) {
        painted.opacity = opacity;
        el.style.opacity = opacity;
        if (el.dataset.gap) el.style.pointerEvents = Number(opacity) > .7 ? "auto" : "none";
      }
      if (transform !== undefined && painted.transform !== transform) {
        painted.transform = transform;
        el.style.transform = transform;
      }
      if (stem !== undefined && painted.stem !== stem) {
        painted.stem = stem;
        el.style.setProperty("--stem-x", stem);
      }
    }

    /** Context labels and badges follow their anchors. */
    function drawOverlays(scene: SceneState, project: (anchor: HarborAnchor) => ScreenPoint | null) {
      const b = beatRef.current;
      placed.length = 0;
      OVERLAYS.forEach((o, i) => {
        const el = overlayRefs.current[i];
        if (!el) return;
        let opacity = o.show(b, scene);
        const projected = opacity > 0.01 ? project(o.anchor) : null;
        if (!projected) {
          paintOverlay(i, el, "0");
          return;
        }
        const p = toScreen(projected);
        const dim = overlaySizes[i] ?? { w: 0, h: 0, stem: 16 };
        const box = { left: p.x - dim.w / 2, top: p.y - dim.stem - dim.h, right: p.x + dim.w / 2, bottom: p.y };
        // Hysteresis: a label hidden by a collision needs a little clearance before it returns.
        const pad = overlayHidden.has(i) ? 10 : 0;
        const hits = (r: Rect) => blockers.some((x) => overlaps(r, x, pad)) || placed.some((x) => overlaps(r, x, 4 + pad));
        // A label may slide sideways along its stem (never off it) to clear a card or another label.
        if (hits(box)) {
          const room = Math.max(0, dim.w / 2 - 14);
          for (const dx of [-room * 0.5, room * 0.5, -room, room]) {
            const moved = { ...box, left: box.left + dx, right: box.right + dx };
            if (!hits(moved)) {
              box.left = moved.left;
              box.right = moved.right;
              break;
            }
          }
        }
        const offStage = box.left < 4 || box.right > size.w - 4 || box.top < 0 || box.bottom > size.h;
        const blocked = offStage || hits(box);
        if (blocked) {
          overlayHidden.add(i);
          opacity = 0;
        } else {
          overlayHidden.delete(i);
          placed.push(box);
        }
        paintOverlay(i, el, opacity.toFixed(3), `translate(${box.left.toFixed(1)}px, ${box.top.toFixed(1)}px)`, `${(p.x - box.left).toFixed(1)}px`);
      });
    }

    function updateBeat(u: number) {
      const next = StoryCues.beatAt(u);
      const prev = beatRef.current;
      if (next.step !== prev.step || next.sub !== prev.sub) {
        beatRef.current = next;
        setBeat(next);
        window.clearTimeout(measureTimer);
        measureTimer = window.setTimeout(() => {
          measureCards();
          kick();
        }, 420);
      }
    }

    function frame(time: number) {
      raf = 0;
      const realDt = last ? (time - last) / 1000 : 0.016;
      const dt = Math.min(0.1, realDt);
      last = time;
      // The ambient clock (swell, drifting boats, gulls, the lamp) always runs, unless motion is reduced.

      // The scroll as Lenis left it on this tick (the scroll event only arrives with the next frame).
      if (cinematic) {
        uTarget = linearFromScroll();
        arrivalTarget = arrivalFromScroll();
        paintDive(diveSpan ? clamp((window.scrollY - diveStart) / diveSpan, 0, 1) : 0);
      }
      const ambient = !reduceQuery.matches && (!hero || arrivalTarget > 0);
      if (ambient) ambientT += Math.min(0.3, realDt);
      // Copy, cards, overlays and the cobalt hero follow the same damped position as the scene.
      const stage3d = stage3dRef.current;
      let settled: boolean;
      if (stage3d) {
        settled = render3d(stage3d, dt);
      } else {
        updateArrival(arrivalTarget);
        settled = renderSvg(time, dt);
      }
      if (inView && document.visibilityState === "visible" && (!settled || ambient)) {
        raf = SmoothScroll.requestFrame(frame);
      } else {
        last = 0;
      }
    }

    function kick() {
      if (!cinematic || raf) return;
      raf = SmoothScroll.requestFrame(frame);
    }

    // Scrolling back to the hero leaves the last clicked chapter in the URL.
    // Retire that fragment without adding a history entry or dropping query parameters.
    function clearSectionAtTop() {
      if (!hero || window.scrollY > 0 || !location.hash) return;
      const section = document.getElementById(location.hash.slice(1));
      if (location.hash === "#product" || section?.matches(".hs-step, .hb-sec, .platform-track")) {
        history.replaceState(history.state, "", location.pathname + location.search);
      }
    }

    function onScroll() {
      clearSectionAtTop();
      if (!cinematic) return;
      const entered = window.scrollY - arrivalStart;
      if (hero && !entrancePlayed && !document.body.classList.contains("nav-open")) {
        if (entered >= arrivalLength) entrancePlayed = true;
        else if (entered > 8 && entered < arrivalLength * .25) playEntrance();
      }
      uTarget = linearFromScroll();
      arrivalTarget = arrivalFromScroll();
      if (inView) {
        kick();
        return;
      }
      // Below the story (the report, #build-examples, proof...) scrolling renders no 3D frames; the
      // state still follows the scroll, and the first frame back lands on it without catching up.
      uDisp = uTarget;
      snapNext = true;
      updateBeat(uTarget);
    }

    function onResize() {
      cancelEntrance();
      measure();
      paintedArrival = -1;
      hole.paintedR = -1;
      arrivalTarget = arrivalFromScroll();
      updateArrival(arrivalTarget);
      uTarget = linearFromScroll();
      uDisp = uTarget;
      snapNext = true;
      updateBeat(uDisp);
      kick();
    }

    function onPointer(event: PointerEvent) {
      if (event.pointerType === "touch" || !cinematic || (hero && arrivalTarget === 0)) return;
      pointerTarget = {
        x: (event.clientX / window.innerWidth) * 2 - 1,
        y: (event.clientY / window.innerHeight) * 2 - 1
      };
      kick();
    }

    /** Scroll to a step's centre, so every jump lands on the same settled state. */
    jumpRef.current = (index: number, smooth: boolean) => {
      if (!cinematic) return false;
      const el = markRefs.current[index];
      if (!el) return false;
      const r = el.getBoundingClientRect();
      const top = index === 0 ? anchors[0] : r.top + window.scrollY + (r.height - window.innerHeight) / 2;
      // Lenis when it runs (a timed, eased jump), native otherwise; instant when motion is reduced.
      SmoothScroll.scrollTo(top, { smooth: smooth && !reduceQuery.matches });
      return true;
    };

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((e) => e.isIntersecting);
        if (inView) kick();
      },
      { rootMargin: "0px" }
    );
    io.observe(root);

    const ro = new ResizeObserver(() => onResize());
    ro.observe(root);

    // Cards and labels change size with the language and fonts.
    const cardRo = new ResizeObserver(() => {
      measureCards();
      kick();
    });
    overlayRefs.current.forEach((el) => el && cardRo.observe(el));

    /**
     * Same-page anchors: a chapter id lands on that chapter's settled state (the
     * chapters' articles sit in the sticky deck, so a native jump would miss);
     * other targets scroll with Lenis when it runs and take focus, like a native
     * anchor jump. The skip link jumps at once.
     */
    function onAnchorClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href^="#"]');
      const id = link ? decodeURIComponent(link.getAttribute("href")!.slice(1)) : "";
      if (!link || !id) return;
      if (id === "hero-url-input" && hero) {
        event.preventDefault();
        cancelEntrance();
        history.replaceState(history.state, "", location.pathname + location.search);
        SmoothScroll.scrollTo(0, { smooth: false });
        snapNext = true;
        updateArrival(0);
        kick();
        document.getElementById(id)?.focus({ preventScroll: true });
        return;
      }
      if (link.hasAttribute("data-story-enter") && playEntrance()) {
        event.preventDefault();
        return;
      }
      // A deliberate skip to the report or services must not trigger the first-wheel entrance.
      if (hero && cinematic && id !== "observe") {
        entrancePlayed = true;
        cancelEntrance();
      }
      const index = id === "top" ? 0 : STEP_IDS.indexOf(id as (typeof STEP_IDS)[number]);
      if (index >= 0 && jumpRef.current(index, true)) {
        event.preventDefault();
        history.replaceState(null, "", `#${id}`);
        return;
      }
      const target = document.getElementById(id);
      const enterStory = link.hasAttribute("data-story-enter");
      if (!target || (!SmoothScroll.active && !enterStory)) return;
      event.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(target).scrollMarginTop) || 0);
      SmoothScroll.scrollTo(top, { smooth: enterStory || (!link.closest(".hs-cobalt-hero") && !link.classList.contains("harbor-skip")) });
      if (!target.matches("a, button, input, select, textarea, summary, [tabindex]")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
      history.replaceState(null, "", `#${id}`);
    }

    const onVisibility = () => kick();
    const onMotionPref = () => onResize();
    const onKick = () => kick();
    /** A chapter hash typed or traversed later (back/forward) lands like a direct link, not on the deck's article. */
    const onHashChange = () => {
      if (location.hash === "#top" || location.hash === "#product") {
        if (!jumpRef.current(0, false) && location.hash === "#product") document.getElementById("top")?.scrollIntoView();
        return;
      }
      const index = STEP_IDS.indexOf(window.location.hash.slice(1) as (typeof STEP_IDS)[number]);
      if (index > 0) jumpRef.current(index, false);
    };

    onResize();
    // On refresh the browser restores the reader's position. Replaying a
    // chapter jump here can briefly expose the harbor over the restored hero.
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (hero && navigation?.type === "reload" && new URL(navigation.name).pathname === location.pathname) {
      if (document.readyState === "complete") clearSectionAtTop();
      else window.addEventListener("pageshow", clearSectionAtTop, { once: true });
    } else {
      onHashChange();
    }
    window.addEventListener("wheel", onEntranceWheel, { passive: true, capture: true });
    window.addEventListener("keydown", onEntranceKey);
    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    reduceQuery.addEventListener("change", onMotionPref);
    root.addEventListener("harbor:kick", onKick);
    document.addEventListener("click", onAnchorClick);
    document.fonts?.ready.then(() => {
      measureCards();
      kick();
    });

    return () => {
      cancelEntrance();
      window.removeEventListener("wheel", onEntranceWheel, true);
      window.removeEventListener("keydown", onEntranceKey);
      SmoothScroll.cancelFrame(raf);
      window.clearTimeout(measureTimer);
      io.disconnect();
      ro.disconnect();
      cardRo.disconnect();
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("pageshow", clearSectionAtTop);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
      reduceQuery.removeEventListener("change", onMotionPref);
      root.removeEventListener("harbor:kick", onKick);
      document.removeEventListener("click", onAnchorClick);
      if (heroNode) {
        heroNode.inert = false;
        heroNode.removeAttribute("aria-hidden");
        heroNode.removeAttribute("data-dissolved");
        heroNode.style.opacity = "";
        heroNode.style.maskImage = "";
      }
      for (const el of [heroParts.copy, heroParts.cards]) {
        if (!el) continue;
        el.style.opacity = "";
        el.style.transform = "";
      }
      if (deckNode) {
        deckNode.inert = false;
        deckNode.style.opacity = "";
      }
    };
  }, [rtl, hero]);

  // A single WebGL context travels through the stacked phone layout.
  const surface = useMemo(() => {
    if (load3d !== "vignette") return null;
    const host = document.createElement("div");
    host.className = "hs-vignette__live";
    return host;
  }, [load3d]);

  useEffect(() => {
    const root = rootRef.current;
    if (!surface || !root) return;
    // Move the portal host, never the React canvas. Each resting view keeps
    // its own snapshot, while only the nearest shot consumes live frames.
    const box = surface;
    const shots = Array.from(root.querySelectorAll<HTMLElement>(".hs-vignette"));
    let live = shots[0];
    live.append(box);
    let arrival = 1;
    let u = 0;
    let dive = 0;
    let scanView = true;
    let snap = true;
    let tags: HTMLElement[] = [];
    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let last = 0;
    let t = 0;
    let inView = true;
    const nearby = new Set<HTMLElement>();
    let timer = 0;
    let lastScroll = -Infinity;
    const onScroll = () => {
      lastScroll = performance.now();
      scanView = true;
      if (inView) kick();
    };

    function renderLive(dt = 0) {
      const stage = stage3dRef.current;
      if (!stage) return false;
      if (scanView) {
        scanView = false;
        const viewport = window.innerHeight;
        const middle = viewport * .46;
        let nearest = live;
        let delta = Infinity;
        for (const shot of shots) {
          const rect = shot.getBoundingClientRect();
          const d = middle - rect.top - rect.height * .5;
          if (Math.abs(d) < Math.abs(delta)) { delta = d; nearest = shot; }
        }
        // Let the boat sail into the opening as it scrolls into view. Keep
        // the labelled shots at their still camera poses throughout the swipe.
        const step = Number(nearest.dataset.step);
        const entry = clamp(1 + delta / middle);
        arrival = step === 0 && hero ? .38 + .62 * entry : 1;
        u = StoryCues.vignette(step, entry);
        dive = 0;
        if (step === 6 && !reduceQuery.matches) {
          // The last mobile shot pins inside its own track. Keep measuring
          // the moving track, since the pinned canvas no longer moves.
          const run = nearest.parentElement!.getBoundingClientRect();
          const height = nearest.clientHeight;
          const travel = run.height - height;
          if (travel > 1) {
            u = 6 + clamp(1 - run.top / (viewport * .72));
            dive = clamp(-run.top / travel);
          }
        }
        dive = updateDive(networkRef.current, dive);
        if (nearest !== live) {
          live.removeAttribute("data-delivered");
          for (const tag of tags) {
            tag.style.removeProperty("--live-x");
            tag.style.removeProperty("--live-y");
            tag.style.opacity = "";
          }
          live = nearest;
          live.append(box);
          tags = Array.from(live.querySelectorAll<HTMLElement>(".hs-ctx--still"));
          snap = true;
        }
      }
      const w = box.clientWidth;
      const h = box.clientHeight;
      if (!w || !h) return false;
      const step = Number(live.dataset.step);
      const frame = stage.frame({
        arrival, dive, uTarget: u, pointerTarget: { x: 0, y: 0 },
        focusTarget: { x: w / 2, y: h * .56 },
        freeWidth: w, ambient: t, dt, snap
      });
      snap = false;
      live.classList.add("is-3d");
      if (step === 4) live.toggleAttribute("data-delivered", frame.scene.crane >= 1);
      for (const tag of tags) {
        const point = stage.project(tag.dataset.anchor as HarborAnchor);
        tag.style.opacity = point ? "1" : "0";
        if (point) {
          tag.style.setProperty("--live-x", (100 * point.x / w).toFixed(2) + "%");
          tag.style.setProperty("--live-y", (100 * point.y / h).toFixed(2) + "%");
        }
      }
      return true;
    }

    /**
     * One still per chapter vignette, spread over a few tasks so scrolling stays
     * smooth; the vignette nearest the viewport is rendered first.
     */
    function renderStills() {
      const stage = stage3dRef.current;
      const mid = window.innerHeight / 2;
      timer = 0;
      if (!stage || !nearby.size) return;
      // The WebGL snapshot can synchronize with the GPU even when WebP
      // encoding is async. Leave the fallback in place during a swipe.
      const delay = 120 - (performance.now() - lastScroll);
      if (delay > 0) {
        timer = window.setTimeout(renderStills, Math.ceil(delay));
        return;
      }
      const items = Array.from(nearby);
      const distance = (e: HTMLElement) => {
        const r = e.getBoundingClientRect();
        return Math.abs(r.top + r.height / 2 - mid);
      };
      const el = items.sort((a, b) => distance(a) - distance(b))[0];
      if (!el) return;
      nearby.delete(el);
      el.dataset.still = "1";
      const step = Number(el.dataset.step);
      const overlays = Array.from(el.querySelectorAll<HTMLElement>(".hs-ctx--still"));
      const anchors = overlays.map((o) => o.dataset.anchor as HarborAnchor);
      const result = stage.still(step, el.clientWidth, el.clientHeight, anchors);
      renderLive();
      if (result) {
        void result.image.then((blob) => {
          if (!blob || !el.isConnected || stage !== stage3dRef.current) return;
          const url = URL.createObjectURL(blob);
          const img = new Image();
          img.className = "hs-vignette__still";
          img.alt = "";
          img.onload = () => {
            URL.revokeObjectURL(url);
            if (stage !== stage3dRef.current) return;
            el.classList.add("is-3d");
          };
          img.onerror = () => URL.revokeObjectURL(url);
          el.prepend(img);
          img.src = url;
        }, () => { /* Keep the server-rendered illustration if capture fails. */ });
        overlays.forEach((tag, i) => {
          const p = result.points[i];
          if (!p) {
            tag.style.opacity = "0";
            return;
          }
          tag.style.setProperty("--point-x", `${((p.x / el.clientWidth) * 100).toFixed(2)}%`);
          tag.style.setProperty("--point-y", `${((p.y / el.clientHeight) * 100).toFixed(2)}%`);
        });
      }
      if (nearby.size) timer = window.setTimeout(renderStills, 40);
    }

    function frame(time: number) {
      raf = 0;
      const dt = last ? Math.min(0.1, (time - last) / 1000) : 0.016;
      last = time;
      const ambient = !reduceQuery.matches;
      if (ambient) t += dt;
      if (!renderLive(dt)) return;
      if (!timer && nearby.size) timer = window.setTimeout(renderStills, 60);
      if (inView && ambient && document.visibilityState === "visible") raf = SmoothScroll.requestFrame(frame);
      else last = 0;
    }

    function kick() {
      if (!raf) raf = SmoothScroll.requestFrame(frame);
    }

    const visible = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
      }
      inView = visible.size > 0;
      scanView = true;
      if (inView) kick();
    });
    shots.forEach(shot => io.observe(shot));
    const stillObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const el = entry.target as HTMLElement;
        if (entry.isIntersecting && !el.dataset.still) nearby.add(el);
        else nearby.delete(el);
      }
      if (nearby.size && !timer && stage3dRef.current) timer = window.setTimeout(renderStills, 40);
    }, { rootMargin: "50% 0px" });
    shots.forEach(el => stillObserver.observe(el));
    window.addEventListener("resize", onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    root.addEventListener("harbor:kick", kick);
    document.addEventListener("visibilitychange", kick);
    kick();
    return () => {
      SmoothScroll.cancelFrame(raf);
      window.clearTimeout(timer);
      io.disconnect();
      stillObserver.disconnect();
      box.remove();
      window.removeEventListener("resize", onScroll);
      root.querySelectorAll<HTMLElement>(".hs-vignette").forEach((el) => {
        el.classList.remove("is-3d");
        el.removeAttribute("data-delivered");
        delete el.dataset.still;
        el.querySelector(".hs-vignette__still")?.remove();
        el.querySelectorAll<HTMLElement>(".hs-ctx--still").forEach((tag) => {
          tag.style.opacity = "";
          tag.style.removeProperty("--live-x");
          tag.style.removeProperty("--live-y");
        });
      });
      window.removeEventListener("scroll", onScroll);
      root.removeEventListener("harbor:kick", kick);
      document.removeEventListener("visibilitychange", kick);
    };
  }, [surface, hero]);

  const current = chapterFor(beat.step);
  const [gap, setGap] = useState<Gap>("content");
  const inspect = (event: { target: EventTarget }) => {
    const key = (event.target as Element).closest<HTMLElement>("[data-gap]")?.dataset.gap;
    if (key && GAPS.includes(key as Gap)) setGap(key as Gap);
  };
  const overlayText = useMemo<Record<string, string>>(() => {
    return Object.fromEntries(OVERLAYS.map(o => [o.key, j(`race.${o.key}`)]));
  }, [j]);
  return (
    <section
      ref={rootRef}
      className={`hs${hero ? " hs--cobalt-arrival" : ""}`}
      data-story-root
      data-dive={scene3d ? "" : undefined}
      data-gap-active={gap}
      onPointerOver={inspect}
      onClick={inspect}
      style={{ "--hs-steps": STEP_IDS.length, "--network-travel": NETWORK_TRAVEL } as CSSProperties}
    >
      {/* Stream the first viewport before any of the harbor illustration. */}
      {hero ? (
        <div ref={heroRef} className="hs-cobalt-hero harbor-hero">
          {hero}
          <a href="#top" data-story-enter className="hs-enter-guide"><span>{t("guide.enter")}</span><span aria-hidden>↓</span></a>
          {/* Sailtru's boat sails in across the cobalt here (drawn by the 3D harbor, from its camera). */}
          <canvas ref={setBoatCanvas} className="hs-boat-overlay" aria-hidden />
        </div>
      ) : null}

      <HarborDefs />
      <div className="hs-colmark" aria-hidden />

      <div ref={stageRef} className="hs-stage" aria-hidden data-harbor3d="fallback" data-step={beat.step}>
        <svg className="hs-world" width="100%" height="100%">
          <Layers scene={INITIAL_SCENE} maskId={maskId} refs={setLayerRef} />
        </svg>
        {load3d === "stage" ? (
          <div className="hs-world3d">
            <HarborScene3D layout="stage" mirror={rtl} boatCanvas={hero ? boatCanvas : null} onStage={onStage3d} onReady={onReady3d} onError={onError3d} />
          </div>
        ) : null}
        <div className="hs-stage__veil" />
        <div className="hs-overlays">
          {OVERLAYS.map((o, i) => (
            <span
              key={o.key}
              data-gap={o.gap}
              ref={(el) => {
                overlayRefs.current[i] = el;
              }}
              className={`hs-ctx hs-ctx--label${o.accent ? " hs-ctx--accent" : ""}`}
              style={{ opacity: 0, ...(o.stem ? { "--stem": `${o.stem}px` } : null) } as CSSProperties}
            >
              <OverlayBody spec={o} text={overlayText[o.key] ?? ""} />
            </span>
          ))}
        </div>
      </div>

      <div ref={deckRef} className="hs-deck hj-deck">
        <article id="top" data-step="0" aria-labelledby="hs-title-opening"
          className={`hs-step hs-step--opening hj-chapter ${current === 0 ? "is-current" : "is-past"}`}>
          <div className="hs-step__pin">
            <div className="hs-step__copy">
              <RevealHeading as={belowHero ? "h2" : "h1"} id="hs-title-opening"
                className="hs-hero__title" text={j("intro")} accentClassName="hs-hero__accent" />
              <p className="hs-hero__support">{j("introBody")}</p>
              <div className="hs-actions">
                <a href="#find" className="hs-btn hs-btn--primary">{j("start")} <span aria-hidden>↓</span></a>
              </div>
            </div>
            <div className="hs-step__demo">
              <Vignette step={0} texts={overlayText} live={surface ? createPortal(<HarborScene3D layout="vignette" mirror={rtl} onStage={onStage3d} onReady={onReady3d} onError={onError3d} />, surface) : null} />
            </div>
          </div>
        </article>

        {CHAPTERS.map((step, i) => {
          const id = STEP_IDS[step];
          return (
            <article key={id} id={id} data-step={step} aria-labelledby={`hs-title-${id}`}
              className={`hs-step hj-chapter hs-step--${id}${current === step ? " is-current" : ""}${current > step ? " is-past" : ""}`}>
              <div className="hs-step__pin">
                <div className="hs-step__copy hs-narr hs-narr--message">
                  <p className="hs-narr__label">
                    <span className="hs-narr__num" dir="ltr">0{i + 1}</span>{j(`${id}.label`)}
                  </p>
                  <RevealHeading id={`hs-title-${id}`} className="hs-step__title" text={j(`${id}.title`)} />
                  <p className="hs-narr__summary">{j(`${id}.body`)}</p>
                  {step === 1 && <p className="hj-example">
                    {j("race.sample")}<span className="hj-values"> {j("race.numbers")}</span>
                  </p>}
                  {step === 2 && (
                    <div className="hj-gaps">
                      <div role="group" aria-label={j("race.gapLabel")}>
                        {GAPS.map(key => <button key={key} type="button" aria-pressed={gap === key}
                          onClick={() => setGap(key)}>{j(`race.${key}`)}</button>)}
                      </div>
                      <p key={gap} aria-live="polite">{j(`race.${gap}Note`)}</p>
                    </div>
                  )}
                </div>
                <div className="hs-step__demo">
                  <Vignette step={step} texts={overlayText} />
                </div>
                {step === 6 && (
                  <div className="hj-cta">
                    {hero ? <>
                      <label htmlFor="harbor-url-input">{j("race.question")}</label>
                      <HomepageScan closing />
                    </> : <a href="#sample-report" className="hj-more" data-conversion="sample">{j("report")} ↓</a>}
                  </div>
                )}
              </div>
            </article>
          );
        })}
        <nav className="hj-course" aria-label={j("chapterNav")}>
          {CHAPTERS.map((step, i) => (
            <a key={step} href={`#${STEP_IDS[step]}`} aria-current={step === current ? "step" : undefined}>
              <span dir="ltr">0{i + 1}</span>{j(`${STEP_IDS[step]}.label`)}
            </a>
          ))}
        </nav>
      </div>

      <div className="hs-track" aria-hidden>
        {hero ? <div className="hs-arrival-track" style={{ "--arrival-len": CobaltArrival.LENGTH } as CSSProperties} /> : null}
        {STEP_IDS.map((id, index) => (
          <div
            key={id}
            ref={(el) => {
              markRefs.current[index] = el;
            }}
            className="hs-mark"
            style={{ "--len": STEP_LENGTH[id] } as CSSProperties}
          />
        ))}
        <div className="hs-descent" />
      </div>
      {hero ? <PlatformNetwork sceneRef={networkRef} /> : null}
    </section>
  );
}
