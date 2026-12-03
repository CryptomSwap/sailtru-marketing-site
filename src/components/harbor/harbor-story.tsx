"use client";

import dynamic from "next/dynamic";
import { useLocale, useTranslations } from "next-intl";
import { memo, useCallback, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { AccentText, AccentWords } from "@/components/ui/accent-text";
import { ProviderMark, StepDemo } from "./artifacts";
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
  cranePose,
  type LayerName
} from "./harbor-world";
import type { ProviderId } from "./providers";
import {
  CobaltArrival,
  DESKTOP_POSES,
  MOBILE_POSES,
  SOURCE_BUOYS,
  STEP_BEATS,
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

/** The 3D harbor loads on demand, after the page is interactive; the SVG harbor is server-rendered first. */
const HarborScene3D = dynamic(() => import("./three/harbor-scene"), { ssr: false, loading: () => null });

const LAYERS: LayerName[] = ["sky", "far", "mid", "main", "fore"];

/** Steps 1–6 are the chapters with a narrative card, lines and a demonstration. */
const CHAPTER_STEPS = [1, 2, 3, 4, 5, 6];

/** The illustrated harbor as server-rendered; the loop moves it from there imperatively. */
const INITIAL_SCENE = sceneAt(0, 0);

type OverlaySpec = {
  key: string;
  anchor: HarborAnchor;
  kind: "badge" | "label";
  provider?: ProviderId;
  /** Accent (cobalt) for the active finding F01 only. */
  accent?: boolean;
  /** The active provider's badge is larger than the supporting ones. */
  lead?: boolean;
  /** Opacity on the cinematic stage for a beat and scene. */
  show: (b: Beat, scene: SceneState) => number;
  /** Phone and reduced-motion stills that carry this overlay. */
  stills?: number[];
  /** Stem length in px (a longer stem lifts a label above its neighbours). */
  stem?: number;
};

/**
 * Context labels and platform badges attached to things in the harbor. They
 * follow their anchors as the camera and the boats move; a label that would
 * cover a card, the header or another label is hidden instead.
 */
const OVERLAYS: OverlaySpec[] = [
  { key: "provider0", anchor: "provider0", kind: "badge", provider: "chatgpt", lead: true, show: (b, s) => (b.step === 1 ? s.providers : 0), stills: [1] },
  { key: "provider1", anchor: "provider1", kind: "badge", provider: "google", show: (b, s) => (b.step === 1 && b.sub < 2 ? s.providers * 0.92 : 0) },
  { key: "provider2", anchor: "provider2", kind: "badge", provider: "perplexity", show: (b, s) => (b.step === 1 && b.sub < 2 ? s.providers * 0.92 : 0) },
  { key: "boat", anchor: "boat", kind: "label", show: (b) => (b.step === 1 && b.sub < 2 ? 1 : 0) },
  { key: "area0", anchor: "tag0", kind: "label", show: (b, s) => (b.step === 1 ? s.sources : 0) },
  { key: "area1", anchor: "tag1", kind: "label", stem: 22, show: (b, s) => (b.step === 1 ? s.sources : 0) },
  { key: "area2", anchor: "tag2", kind: "label", stem: 92, show: (b, s) => (b.step === 1 ? s.sources : 0) },
  { key: "f01", anchor: "marker", kind: "label", accent: true, show: (b) => (b.step === 2 && b.sub >= 1 ? 1 : 0), stills: [2] },
  { key: "crate", anchor: "crate", kind: "label", accent: true, show: (b) => (b.step === 4 ? 1 : 0), stills: [4] },
  { key: "client", anchor: "client", kind: "label", show: (b) => (b.step === 6 ? 1 : 0), stills: [6] },
  { key: "next", anchor: "nextBuoy", kind: "label", show: (b, s) => (b.step === 6 ? s.nextRoute : 0) }
];

/** Demonstration-card leaders: from the card to the thing it is about. */
const LEADERS: Record<number, (b: Beat) => HarborAnchor | null> = {
  1: () => "provider0",
  2: (b) => (b.sub >= 1 ? "marker" : null)
};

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
  boat: { x: SvgReach.x(1040, SvgReach.FIND), y: 420 },
  landfall: { x: 640, y: 720 },
  provider0: { x: SvgReach.x(1555, SvgReach.FIND), y: 562 },
  provider1: { x: SvgReach.x(1416, SvgReach.FIND), y: 558 },
  provider2: { x: SvgReach.x(1486, SvgReach.FIND), y: 560 },
  client: { x: SvgReach.x(3690, SvgReach.SHIPYARD), y: 560 },
  nextBuoy: { x: SvgReach.x(4340, SvgReach.REVIEW), y: 790 }
};

/** Vignette framing (portrait-friendly stills for mobile and reduced motion). */
const VIGNETTE = { w: 600, h: 380 };

type Rect = { left: number; top: number; right: number; bottom: number };

function overlaps(a: Rect, b: Rect, pad = 0) {
  return a.left < b.right + pad && a.right > b.left - pad && a.top < b.bottom + pad && a.bottom > b.top - pad;
}

/** Which line a step shows: its own line while current, its last line once passed, its first line before. */
function lineFor(step: number, beat: Beat) {
  if (step < beat.step) return STEP_BEATS[STEP_IDS[step]] - 1;
  if (step > beat.step) return 0;
  return beat.sub;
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
  if (spec.kind === "badge" && spec.provider) {
    return <ProviderMark id={spec.provider} size={spec.lead ? 30 : 22} />;
  }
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
            className={`hs-ctx hs-ctx--${o.kind} hs-ctx--still${o.accent ? " hs-ctx--accent" : ""}${o.lead ? " hs-ctx--lead" : ""}`}
            style={{ "--x": `${(p.x / VIGNETTE.w) * 100}%`, "--y": `${(p.y / VIGNETTE.h) * 100}%` } as CSSProperties}
          >
            <OverlayBody spec={o} text={texts[o.key] ?? ""} />
          </span>
        );
      })}
    </div>
  );
});

/** A chapter's complete demonstration (stacked layout and assistive tech); it never changes with the beat. */
const DemoComplete = memo(function DemoComplete({ step }: { step: number }) {
  return <StepDemo step={step} sub={9} inline />;
});

export function HarborStory({ belowHero = false, scene3d = false, hero }: { belowHero?: boolean; scene3d?: boolean; hero?: ReactNode } = {}) {
  const t = useTranslations("harbor");
  const locale = useLocale();
  const rtl = locale === "he";
  const maskId = `hw-route-stage-${useId().replace(/:/g, "")}`;

  const heroRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<Partial<Record<LayerName, SVGGElement | null>>>({});
  const leaderRef = useRef<SVGSVGElement>(null);
  const overlayRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const markRefs = useRef<(HTMLElement | null)[]>([]);
  const slotRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const deckRef = useRef<HTMLDivElement>(null);
  /** The transparent canvas over the cobalt hero that SailTru's boat sails in on. */
  const [boatCanvas, setBoatCanvas] = useState<HTMLCanvasElement | null>(null);
  const jumpRef = useRef<(index: number, smooth: boolean) => boolean>(() => false);

  const [beat, setBeat] = useState<Beat>({ step: 0, sub: 0 });
  /** Which 3D view is loaded: the sticky stage (desktop) or the phone vignettes. */
  const [load3d, setLoad3d] = useState<"stage" | "vignette" | null>(null);
  /** data-harbor3d is written straight to the stage: it mirrors an external system (WebGL), not React state. */
  const setHarbor3d = useCallback((state: Harbor3DState) => {
    if (stageRef.current) stageRef.current.dataset.harbor3d = state;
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
    const mode = stageRef.current && getComputedStyle(stageRef.current).display !== "none" ? "stage" : "vignette";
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
      if (WebGLSupport.prefersReducedMotion() || !WebGLSupport.available()) return;
      setHarbor3d("loading");
      setLoad3d(mode);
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
      { rootMargin: mode === "vignette" ? "200px 0px" : "100% 0px" }
    );
    io.observe(mode === "vignette" ? root.querySelector(".hs-vignette--opening") ?? root : root);
    return () => {
      io.disconnect();
      cancelRic(idle);
    };
  }, [scene3d, setHarbor3d, belowHero]);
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
    let cardRects: Record<number, DOMRect | null> = {};
    let blockers: Rect[] = [];
    let overlaySizes: { w: number; h: number; stem: number }[] = [];
    const overlayHidden = new Set<number>();
    /** What each overlay last had written, so unchanged styles are never written again. */
    const overlayPainted = OVERLAYS.map(() => ({ opacity: "", transform: "", stem: "" }));
    const placed: Rect[] = [];
    const points = new Map<HarborAnchor, { x: number; y: number }>();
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
      providers: q<SVGGElement>('[data-hw="providers"]'),
      craneLoad: q<SVGGElement>('[data-hw="crane-load"]'),
      trolley: q<SVGRectElement>('[data-hw="crane-trolley"]'),
      cable: q<SVGLineElement>('[data-hw="crane-cable"]'),
      crate: q<SVGGElement>('[data-hw="crane-crate"]'),
      glow: q<SVGRectElement>('[data-hw="workshop-glow"]'),
      waves: q<SVGGElement>(".hw-waves"),
      pennant: q<SVGPathElement>(".hw-pennant")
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
      measureCards();
    }

    /**
     * Card, chapter-bar and overlay sizes relative to the stage, so overlays
     * and leaders need no per-frame layout reads.
     */
    function measureCards() {
      const origin = stage!.getBoundingClientRect();
      const rel = (r: DOMRect) => new DOMRect(r.left - origin.left, r.top - origin.top, r.width, r.height);
      const room = stage!.querySelector<HTMLElement>(".hs-artifacts")?.clientHeight ?? 0;
      cardRects = {};
      const keys = Object.keys(slotRefs.current).map(Number);
      const cards = keys.map((key) => slotRefs.current[key]?.firstElementChild as HTMLElement | null);
      // Reads, then writes, then reads: one layout for the fit and one for the rects, never one per card.
      const heights = cards.map((el) => el?.offsetHeight ?? 0);
      cards.forEach((el, i) => {
        if (!el || !room || !heights[i]) return;
        // A card taller than the stage scales down to stay whole on short screens.
        const fit = Math.max(0.8, Math.min(1, room / heights[i]));
        el.style.transform = fit < 1 ? `scale(${fit.toFixed(3)})` : "";
        el.style.transformOrigin = rtl ? "top left" : "top right";
      });
      cards.forEach((el, i) => {
        cardRects[keys[i]] = el ? rel(el.getBoundingClientRect()) : null;
      });
      const step = beatRef.current.step;
      blockers = [];
      const card = cardRects[step];
      if (card) blockers.push({ left: card.left, top: card.top, right: card.right, bottom: card.bottom });
      const narr = deckRef.current?.querySelector<HTMLElement>(`.hs-step[data-step="${step}"] .hs-step__copy`);
      if (narr) {
        const r = rel(narr.getBoundingClientRect());
        blockers.push({ left: r.left, top: r.top, right: r.right + 8, bottom: r.bottom + 8 });
      }
      const header = document.querySelector<HTMLElement>(".hh");
      blockers.push({ left: 0, top: 0, right: size.w, bottom: (header?.getBoundingClientRect().bottom ?? 64) + 4 });
      overlaySizes = OVERLAYS.map((o, i) => {
        const el = overlayRefs.current[i];
        return { w: el?.offsetWidth ?? 0, h: el?.offsetHeight ?? 0, stem: o.stem ?? (o.kind === "badge" ? 12 : 16) };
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
      return { x: size.col + sceneW * 0.27, y: size.h * 0.6 };
    }

    function zoomScale() {
      const sceneW = size.w - size.col;
      return clamp(Math.min(sceneW / 900, size.h / 880), 0.68, 1.3);
    }

    /** Where the 3D subject sits: the middle of the free area between the copy column and the active card. */
    function focusTarget3d() {
      const step = beatRef.current.step;
      const card = step > 0 && step < STEP_IDS.length - 1 ? cardRects[step] : null;
      const edge = card ? (rtl ? size.w - card.right : card.left) - 24 : size.w * 0.94;
      const free = Math.max(160, edge - size.col);
      return { x: size.col + free * 0.5, y: size.h * 0.57, free };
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
        if (deck) deck.style.opacity = E.ease(arrival, E.STORY).toFixed(4);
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
      if (deck && deck.inert !== (on && arrival < gone)) deck.inert = on && arrival < gone;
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
        r > 0 ? `radial-gradient(circle at ${x.toFixed(1)}px ${y.toFixed(1)}px, transparent ${(r - 8).toFixed(2)}vmax, #000 ${r.toFixed(2)}vmax)` : "";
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
      if (nodes.pennant) nodes.pennant.setAttribute("transform", ambient ? `skewY(${(Math.sin(tsec * 3.1) * 4).toFixed(2)})` : "");
      nodes.routeMask?.setAttribute("stroke-dasharray", `${scene.route.toFixed(4)} 2`);
      nodes.routeEnd?.setAttribute("opacity", scene.route > 0.96 ? "1" : "0");
      nodes.nextRoute?.setAttribute("opacity", (scene.nextRoute * 0.75).toFixed(3));
      nodes.nextBuoy?.setAttribute("opacity", scene.nextRoute.toFixed(3));
      nodes.pings?.setAttribute("opacity", scene.sources.toFixed(3));
      nodes.marker?.setAttribute("opacity", scene.marker.toFixed(3));
      nodes.providers?.setAttribute("transform", `translate(${((1 - scene.providers) * 160).toFixed(1)} 0)`);
      nodes.providers?.setAttribute("opacity", (0.35 + scene.providers * 0.65).toFixed(3));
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

    /** Context labels and badges follow their anchors; leaders tie the active card to its subject. */
    function drawOverlays(scene: SceneState, project: (anchor: HarborAnchor) => ScreenPoint | null) {
      const b = beatRef.current;
      placed.length = 0;
      points.clear();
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
        if (hits(box) && o.kind === "label") {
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
          // Leaders meet the label on the side facing the card.
          points.set(o.anchor, { x: rtl ? box.left : box.right, y: box.top + dim.h / 2 });
        }
        paintOverlay(i, el, opacity.toFixed(3), `translate(${box.left.toFixed(1)}px, ${box.top.toFixed(1)}px)`, `${(p.x - box.left).toFixed(1)}px`);
      });

      const svg = leaderRef.current;
      if (!svg) return;
      const card = cardRects[b.step];
      const anchor = LEADERS[b.step]?.(b) ?? null;
      let path = "";
      if (card && anchor) {
        // Only a visible label gets a leader.
        const end = points.get(anchor);
        if (end) {
          const edgeX = rtl ? card.right : card.left;
          const from = { x: edgeX, y: clamp(end.y, card.top + 36, card.bottom - 36) };
          if (Math.abs(from.x - end.x) > 24 && (rtl ? end.x > from.x : end.x < from.x)) {
            const mx = (from.x + end.x) / 2;
            path =
              `<path d="M${from.x.toFixed(1)} ${from.y.toFixed(1)} C${mx.toFixed(1)} ${from.y.toFixed(1)} ${mx.toFixed(1)} ${end.y.toFixed(1)} ${end.x.toFixed(1)} ${end.y.toFixed(1)}" />` +
              `<circle cx="${from.x.toFixed(1)}" cy="${from.y.toFixed(1)}" r="3.5" />`;
          }
        }
      }
      if (svg.dataset.d !== path) {
        svg.dataset.d = path;
        svg.innerHTML = path;
      }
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

    function onScroll() {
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
    for (const slot of Object.values(slotRefs.current)) {
      const card = slot?.firstElementChild;
      if (card) cardRo.observe(card);
    }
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
      if (link.hasAttribute("data-story-enter") && playEntrance()) {
        event.preventDefault();
        return;
      }
      const index = id === "top" ? 0 : STEP_IDS.indexOf(id as (typeof STEP_IDS)[number]);
      if (index >= 0 && jumpRef.current(index, true)) {
        event.preventDefault();
        history.replaceState(null, "", `#${id}`);
        return;
      }
      const target = document.getElementById(id);
      if (!target || !SmoothScroll.active) return;
      event.preventDefault();
      SmoothScroll.scrollTo(target, { smooth: !link.classList.contains("harbor-skip") });
      if (!target.matches("a, button, input, select, textarea, summary, [tabindex]")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
      history.replaceState(null, "", `#${id}`);
    }

    const onVisibility = () => kick();
    const onMotionPref = () => onResize();
    const onKick = () => kick();
    /** A chapter hash typed or traversed later (back/forward) lands like a direct link, not on the deck's article. */
    const onHashChange = () => {
      const index = STEP_IDS.indexOf(window.location.hash.slice(1) as (typeof STEP_IDS)[number]);
      if (index > 0) jumpRef.current(index, false);
    };

    onResize();
    // A chapter link opened directly (/#report) lands on that chapter's settled state.
    const hashIndex = STEP_IDS.indexOf(window.location.hash.slice(1) as (typeof STEP_IDS)[number]);
    if (hashIndex > 0) jumpRef.current(hashIndex, false);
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

  // Phones: one live opening view, and 3D stills for the other chapters, from the same WebGL context.
  useEffect(() => {
    const root = rootRef.current;
    if (load3d !== "vignette" || !root) return;
    const live = root.querySelector<HTMLElement>(".hs-vignette--opening");
    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let last = 0;
    let t = 0;
    let inView = true;
    const nearby = new Set<HTMLElement>();
    let timer = 0;

    function renderLive() {
      const stage = stage3dRef.current;
      const box = live?.querySelector<HTMLElement>(".hs-vignette__live");
      if (!stage || !box) return false;
      const w = box.clientWidth;
      const h = box.clientHeight;
      stage.frame({ uTarget: 0, pointerTarget: { x: 0, y: 0 }, focusTarget: { x: w / 2, y: h * 0.56 }, freeWidth: w, ambient: t, snap: true });
      live?.classList.add("is-3d");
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
      const items = Array.from(nearby);
      const distance = (e: HTMLElement) => {
        const r = e.getBoundingClientRect();
        return Math.abs(r.top + r.height / 2 - mid);
      };
      const el = items.sort((a, b) => distance(a) - distance(b))[0];
      if (!stage || !el) return;
      nearby.delete(el);
      el.dataset.still = "1";
      const step = Number(el.dataset.step);
      const overlays = Array.from(el.querySelectorAll<HTMLElement>(".hs-ctx--still"));
      const anchors = overlays.map((o) => o.dataset.anchor as HarborAnchor);
      const result = stage.still(step, el.clientWidth, el.clientHeight, anchors);
      renderLive();
      if (result) {
        let img = el.querySelector<HTMLImageElement>(".hs-vignette__still");
        if (!img) {
          img = document.createElement("img");
          img.className = "hs-vignette__still";
          img.alt = "";
          el.prepend(img);
        }
        img.onload = () => el.classList.add("is-3d");
        img.src = result.url;
        overlays.forEach((tag, i) => {
          const p = result.points[i];
          if (!p) {
            tag.style.opacity = "0";
            return;
          }
          tag.style.setProperty("--x", `${((p.x / el.clientWidth) * 100).toFixed(2)}%`);
          tag.style.setProperty("--y", `${((p.y / el.clientHeight) * 100).toFixed(2)}%`);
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
      if (!renderLive()) return;
      if (!timer && nearby.size) timer = window.setTimeout(renderStills, 60);
      if (inView && ambient && document.visibilityState === "visible") raf = SmoothScroll.requestFrame(frame);
      else last = 0;
    }

    function kick() {
      if (!raf) raf = SmoothScroll.requestFrame(frame);
    }

    const io = new IntersectionObserver((entries) => {
      inView = entries.some((e) => e.isIntersecting);
      if (inView) kick();
    });
    if (live) io.observe(live);
    const stillObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const el = entry.target as HTMLElement;
        if (entry.isIntersecting && !el.dataset.still) nearby.add(el);
        else nearby.delete(el);
      }
      if (nearby.size && !timer && stage3dRef.current) timer = window.setTimeout(renderStills, 40);
    }, { rootMargin: "50% 0px" });
    root.querySelectorAll(".hs-vignette:not(.hs-vignette--opening)").forEach(el => stillObserver.observe(el));
    root.addEventListener("harbor:kick", kick);
    document.addEventListener("visibilitychange", kick);
    kick();
    return () => {
      SmoothScroll.cancelFrame(raf);
      window.clearTimeout(timer);
      io.disconnect();
      stillObserver.disconnect();
      root.removeEventListener("harbor:kick", kick);
      document.removeEventListener("visibilitychange", kick);
    };
  }, [load3d]);

  const jumpTo = (event: React.MouseEvent<HTMLAnchorElement>, index: number) => {
    if (!jumpRef.current(index, true)) return; // stacked layout: native anchor jump
    event.preventDefault();
    history.replaceState(null, "", index === 0 ? "#top" : `#${STEP_IDS[index]}`);
  };

  /** Keyboard focus moving into a chapter that isn't showing brings that chapter into view. */
  const onDeckFocus = (event: React.FocusEvent<HTMLDivElement>) => {
    const article = (event.target as HTMLElement).closest<HTMLElement>(".hs-step");
    const index = Number(article?.dataset.step);
    if (Number.isFinite(index) && index !== beatRef.current.step) jumpRef.current(index, false);
  };

  const overlayText = useMemo<Record<string, string>>(() => {
    const areas = t.raw("ask.areas") as string[];
    return {
      boat: t("ask.boat"),
      area0: areas[0],
      area1: areas[1],
      area2: areas[2],
      f01: `F01 · ${(t.raw("report.findings") as { title: string }[])[0].title}`,
      crate: t("dock.crate"),
      client: t("measure.client"),
      next: t("measure.next")
    };
  }, [t]);
  /** The phones' live opening view (stable while the 3D view mode is unchanged, so the opening vignette stays memoised). */
  const liveOpening = useMemo(
    () =>
      load3d === "vignette" ? (
        <div className="hs-vignette__live">
          <HarborScene3D layout="vignette" mirror={rtl} onStage={onStage3d} onReady={onReady3d} onError={onError3d} />
        </div>
      ) : null,
    [load3d, rtl, onStage3d, onReady3d, onError3d]
  );

  return (
    <section
      ref={rootRef}
      className={`hs${hero ? " hs--cobalt-arrival" : ""}`}
      data-story-root
      style={{ "--hs-steps": STEP_IDS.length } as CSSProperties}
    >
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
        <div className="hs-grain" />
        <div className="hs-stage__veil" />
        <svg ref={leaderRef} className="hs-leaders" width="100%" height="100%" />
        <div className="hs-overlays">
          {OVERLAYS.map((o, i) => (
            <span
              key={o.key}
              ref={(el) => {
                overlayRefs.current[i] = el;
              }}
              className={`hs-ctx hs-ctx--${o.kind}${o.accent ? " hs-ctx--accent" : ""}${o.lead ? " hs-ctx--lead" : ""}`}
              style={{ opacity: 0, ...(o.stem ? { "--stem": `${o.stem}px` } : null) } as CSSProperties}
            >
              <OverlayBody spec={o} text={overlayText[o.key] ?? ""} />
            </span>
          ))}
        </div>
        <div className="hs-artifacts">
          {CHAPTER_STEPS.map((step) => {
            const active = beat.step === step;
            return (
              <div
                key={step}
                ref={(el) => {
                  slotRefs.current[step] = el;
                }}
                className={`hs-slot hs-slot--${step}${active ? " is-active" : ""}${beat.step > step ? " is-past" : ""}`}
              >
                <StepDemo step={step} sub={lineFor(step, beat)} />
              </div>
            );
          })}
        </div>
      </div>

      {hero ? (
        <div ref={heroRef} className="hs-cobalt-hero harbor-hero">
          {hero}
          <a href="#top" data-story-enter className="hs-enter-guide"><span>{t("guide.enter")}</span><span aria-hidden>↓</span></a>
          {/* SailTru's boat sails in across the cobalt here (drawn by the 3D harbor, from its camera). */}
          <canvas ref={setBoatCanvas} className="hs-boat-overlay" aria-hidden />
        </div>
      ) : null}

      <div ref={deckRef} className="hs-deck" onFocus={onDeckFocus}>
        <a className="hs-scroll-guide" href={beat.step >= 6 ? "#sample-report" : `#${STEP_IDS[Math.min(beat.step + 1, 7)]}`}><span>{t(beat.step >= 6 ? "guide.finish" : "guide.continue")}</span><span aria-hidden>↓</span></a>
        {STEP_IDS.map((id, index) => {
          const isHero = id === "opening";
          const isClose = id === "close";
          const current = beat.step === index;
          const article = (
            <article
              key={id}
              id={isHero ? "top" : id}
              data-step={index}
              className={`hs-step hs-step--${id}${current ? " is-current" : ""}${beat.step > index ? " is-past" : ""}`}
              aria-labelledby={`hs-title-${id}`}
            >
              <div className="hs-step__pin">
                {isHero ? (
                  <div className="hs-step__copy">
                    {/* With the cobalt hero above, that hero owns the page h1. */}
                    {belowHero ? (
                      <h2 id="hs-title-opening" className="hs-hero__title">
                        <span className="hs-hero__line">
                          <AccentText text={t("hero.titleA")} accentClassName="hs-hero__accent" as="span" />
                        </span>{" "}
                        <span className="hs-hero__line">
                          <AccentText text={t("hero.titleB")} accentClassName="hs-hero__accent" as="span" />
                        </span>
                      </h2>
                    ) : (
                      <h1 id="hs-title-opening" className="hs-hero__title">
                        <span className="hs-hero__line">
                          <AccentText text={t("hero.titleA")} accentClassName="hs-hero__accent" as="span" />
                        </span>{" "}
                        <span className="hs-hero__line">
                          <AccentText text={t("hero.titleB")} accentClassName="hs-hero__accent" as="span" />
                        </span>
                      </h1>
                    )}
                    <p className="hs-hero__support">{t("hero.support")}</p>
                    <div className="hs-actions">
                      <a href="#sample-report" className="hs-btn hs-btn--primary">
                        {t("hero.primary")}
                      </a>
                      <Link href="/contact" className="hs-btn hs-btn--secondary">
                        {t("hero.secondary")}
                      </Link>
                    </div>
                    <p className="hs-hero__note">{t("hero.note")}</p>
                    <a href="#find" className="hs-cue" onClick={(e) => jumpTo(e, 1)}>
                      <span aria-hidden className="hs-cue__line" />
                      {t("hero.cue")}
                    </a>
                  </div>
                ) : isClose ? (
                  <div className="hs-step__copy hs-narr hs-narr--close">
                    <h2 id="hs-title-close" className="hs-step__title hs-close__title">
                      <span className="hs-close__line">
                        <AccentWords text={t("story.close.titleA")} accentClassName="hs-close__line--accent" />
                      </span>{" "}
                      <span className="hs-close__line">
                        <AccentWords
                          text={t("story.close.titleB")}
                          offset={t("story.close.titleA").split(/\s+/).length}
                          accentClassName="hs-close__line--accent"
                        />
                      </span>
                    </h2>
                    <p className="hs-close__body">{t("story.close.body")}</p>
                    <div className="hs-doors">
                      <a href="#sample-report" className="hs-door">
                        <span className="hs-door__title">{t("story.close.reportTitle")}</span>
                        <span className="hs-door__body">{t("story.close.reportBody")}</span>
                        <span className="hs-door__action hs-btn hs-btn--primary">{t("hero.primary")}</span>
                      </a>
                      <Link href="/contact" className="hs-door">
                        <span className="hs-door__title">{t("story.close.projectTitle")}</span>
                        <span className="hs-door__body">{t("story.close.projectBody")}</span>
                        <span className="hs-door__action hs-btn hs-btn--secondary">{t("hero.secondary")}</span>
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="hs-step__copy hs-narr hs-narr--message">
                    <p className="hs-narr__label">
                      <span className="hs-narr__num" dir="ltr">
                        {String(index).padStart(2, "0")}
                      </span>
                      {t(`story.${id}.label`)}
                    </p>
                    <h2 id={`hs-title-${id}`} className="hs-step__title">
                      <AccentWords text={t(`story.${id}.title`)} />
                    </h2>
                    <p className="hs-narr__summary">{t(`story.${id}.summary`)}</p>
                    <div className="hs-lines hs-narr__example">
                      {(t.raw(`story.${id}.lines`) as string[]).map((line, i) => {
                        const at = lineFor(index, beat);
                        return (
                          <p key={i} className={`hs-line${i === at ? " is-on" : i < at ? " is-done" : ""}`}>
                            {line}
                          </p>
                        );
                      })}
                    </div>
                    <ol className="hs-stages" aria-label={t(`story.${id}.label`)}>
                      {(t.raw(`story.${id}.stages`) as string[]).map((stage, i) => (
                        <li key={stage} aria-current={i === lineFor(index, beat) ? "step" : undefined}>
                          <span className="hs-stages__dot" aria-hidden />{stage}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
                {!isClose ? (
                  <div className="hs-step__demo">
                    <Vignette step={index} texts={overlayText} live={index === 0 ? liveOpening : null} />
                    {!isHero ? <DemoComplete step={index} /> : null}
                  </div>
                ) : null}
              </div>
            </article>
          );
          return article;
        })}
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
      </div>
    </section>
  );
}
