/**
 * One narrative model for the harbor story.
 *
 * Scroll produces a story position. Every visual consumer — camera, boat,
 * route, refit, artifact beats — derives its state from that position here,
 * so a paused, reversed, or jumped scroll always resolves to one coherent scene.
 */

export const STEP_IDS = [
  "opening",
  "find",
  "evidence",
  "report",
  "build",
  "workflow",
  "review",
  "close"
] as const;

export type StepId = (typeof STEP_IDS)[number];

/** Chapters are reading stops. The chart, workshop and final wide shot are
 * continuations of the same chapter, not extra pages the reader has to visit. */
export const CHAPTERS = [1, 2, 4, 6] as const;
export type Chapter = (typeof CHAPTERS)[number];
export function chapterFor(step: number): Chapter | 0 {
  if (step >= 6) return 6;
  if (step >= 4) return 4;
  if (step >= 2) return 2;
  return step === 1 ? 1 : 0;
}

/**
 * Supporting lines per step. Each line is one sub-beat: the narrative card
 * shows one line at a time and the scene and demonstration card act it out.
 */
export const STEP_BEATS: Record<StepId, number> = {
  opening: 1,
  find: 3,
  evidence: 3,
  report: 3,
  build: 3,
  workflow: 4,
  review: 3,
  close: 1
};

/** Relative scroll length of each step (in viewport heights) in the cinematic layout. */
export const STEP_LENGTH: Record<StepId, number> = {
  opening: 0.86,
  find: 1.14,
  evidence: 1.12,
  report: 0.63,
  build: 1.05,
  workflow: 0.65,
  review: 1.04,
  close: 0.88
};

/**
 * The story's path. Each stop keeps the composition it was drawn with (the
 * subject, its props, the camera's view of them), and the stretches of open
 * water between stops are SPREAD times as long, in both harbors.
 */
export class StoryPath {
  static readonly SPREAD = 1.45;
}

/**
 * The illustrated harbor's stretches of coast (main-layer world x). Each moves
 * along +x as a whole, so the opening stays where it was and every later stop
 * sits further from the one before it.
 */
export class SvgReach {
  static readonly ORIGIN = 640;
  static readonly FIND = 1450;
  static readonly EVIDENCE = 1850;
  static readonly REPORT = 2300;
  static readonly SHIPYARD = 3200;
  static readonly REVIEW = 3700;

  /** How far a stretch of coast around `anchor` moves. */
  static shift(anchor: number): number {
    return (anchor - SvgReach.ORIGIN) * (StoryPath.SPREAD - 1);
  }

  /** An authored x moved with its stretch of coast (`anchor`), or with the coast itself. */
  static x(x: number, anchor: number = x): number {
    return x + SvgReach.shift(anchor);
  }
}

export type CameraPose = { x: number; y: number; zoom: number };

/**
 * Desktop camera poses (world units). Altitude changes with meaning:
 * medium establishing → medium find → close evidence → wide report →
 * close dock → closer workshop → wide review → settled close.
 * All poses move left-to-right so the camera never crosses back over itself.
 */
export const DESKTOP_POSES: CameraPose[] = [
  { x: 760, y: 560, zoom: 1.05 },
  { x: SvgReach.x(1330, SvgReach.FIND), y: 600, zoom: 0.72 },
  { x: SvgReach.x(1720, SvgReach.EVIDENCE), y: 640, zoom: 1.3 },
  // The whole recommended route, from the chart to the shipyard.
  { x: SvgReach.x(2580, SvgReach.REPORT), y: 600, zoom: 0.58 },
  { x: SvgReach.x(3200, SvgReach.SHIPYARD), y: 620, zoom: 1.0 },
  { x: SvgReach.x(3760, SvgReach.SHIPYARD), y: 640, zoom: 1.05 },
  { x: SvgReach.x(3580, SvgReach.REVIEW), y: 720, zoom: 0.8 },
  { x: SvgReach.x(3720, SvgReach.REVIEW), y: 720, zoom: 0.7 }
];

/** Portrait vignette poses: wider and lower so the subject sits above the caption. */
export const MOBILE_POSES: CameraPose[] = [
  { x: 829, y: 560, zoom: 0.55 },
  { x: SvgReach.x(1460, SvgReach.FIND), y: 650, zoom: 0.5 },
  { x: SvgReach.x(1910, SvgReach.EVIDENCE), y: 650, zoom: 0.67 },
  { x: SvgReach.x(2860, SvgReach.REPORT), y: 650, zoom: 0.36 },
  { x: SvgReach.x(3170, SvgReach.SHIPYARD), y: 640, zoom: 0.66 },
  { x: SvgReach.x(3560, SvgReach.SHIPYARD), y: 640, zoom: 0.62 },
  { x: SvgReach.x(3640, SvgReach.REVIEW), y: 760, zoom: 0.5 },
  { x: SvgReach.x(3760, SvgReach.REVIEW), y: 760, zoom: 0.45 }
];

/** Boat stations in world units (waterline centre). */
const BOAT_STATIONS = [
  { x: 640, y: 742 },
  { x: SvgReach.x(1100, SvgReach.FIND), y: 744 },
  { x: SvgReach.x(1690, SvgReach.EVIDENCE), y: 748 },
  { x: SvgReach.x(2140, SvgReach.REPORT), y: 746 },
  { x: SvgReach.x(3112, SvgReach.SHIPYARD), y: 792 },
  { x: SvgReach.x(3112, SvgReach.SHIPYARD), y: 792 },
  { x: SvgReach.x(3580, SvgReach.REVIEW), y: 900 },
  { x: SvgReach.x(3840, SvgReach.REVIEW), y: 908 }
];

export const SOURCE_BUOYS = [
  { x: SvgReach.x(1850, SvgReach.EVIDENCE), y: 805 },
  { x: SvgReach.x(2030, SvgReach.EVIDENCE), y: 773 },
  { x: SvgReach.x(2210, SvgReach.EVIDENCE), y: 746 }
];

/** Where the boat moors alongside the pier while we build. */
export const BOAT_DOCKED = { x: SvgReach.x(3112, SvgReach.SHIPYARD), y: 792 };

export function clamp(v: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, v));
}

export function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export function easeInOut(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/** Hold fraction at each end of a transition between two steps. */
const HOLD = 0.28;

/**
 * Story position from the linear scroll position `u` (step index + fraction).
 * Integer story positions are held around each step's centre so the reader
 * gets a still composition while the step text is in view.
 */
export function storyFromLinear(u: number) {
  const max = STEP_IDS.length - 1;
  const cu = clamp(u, 0, max);
  const i = Math.min(Math.floor(cu), max - 1);
  const t = cu - i;
  // Keep the boat stationary at the quay. At sea, use most of the scroll for travel.
  const start = i === 4 ? HOLD : 0.10;
  const end = i === 3 ? HOLD : 0.11;
  const held = clamp((t - start) / (1 - start - end));
  // A smooth velocity peak avoids a lurch halfway through long passages.
  return i + held * held * (3 - 2 * held);
}

export function cameraAt(s: number, poses: CameraPose[]): CameraPose {
  const max = poses.length - 1;
  const cs = clamp(s, 0, max);
  const i = Math.min(Math.floor(cs), max - 1);
  const t = cs - i;
  const a = poses[i];
  const b = poses[i + 1];
  // Zoom interpolates geometrically so wide-to-close changes feel even.
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    zoom: Math.exp(lerp(Math.log(a.zoom), Math.log(b.zoom), t))
  };
}

export type BoatState = { x: number; y: number; heading: number; sailing: number };

export function boatAt(s: number, out: BoatState = { x: 0, y: 0, heading: 0, sailing: 0 }): BoatState {
  const max = BOAT_STATIONS.length - 1;
  const cs = clamp(s, 0, max);
  const i = Math.min(Math.floor(cs), max - 1);
  const t = cs - i;
  const a = BOAT_STATIONS[i];
  const b = BOAT_STATIONS[i + 1];
  // Limited heading: the mast stays upright; the hull only pitches a few degrees.
  const moving = Math.abs(b.x - a.x) > 1 ? Math.sin(t * Math.PI) : 0;
  out.x = lerp(a.x, b.x, t);
  out.y = lerp(a.y, b.y, t) - Math.sin(t * Math.PI) * 6;
  out.heading = -1.5 * moving;
  out.sailing = moving;
  return out;
}

export type SceneState = {
  boat: BoatState;
  /** 0..1 the investigation buoys becoming visible. */
  buoyReveal: number;
  /** 0..1 how much of the recommended route is drawn. */
  route: number;
  /** 0..1 the onward route toward the next decision. */
  nextRoute: number;
  /** 0..1 the three investigation areas (buoys, pings and their labels). */
  sources: number;
  /** Rings around the F01 marker while the finding is being shown. */
  marker: number;
  /** 0..1 the F01 marker turning from ink to the accent once the finding is located; it stays selected. */
  selected: number;
  /** Refit playback (0 = grey, 1 = finished) and progress through the last pass. */
  refit: number;
  pass: number;
  /** Workshop lamp / activity. */
  workshop: number;
};

/** Global beat: which step is in view and which of its lines is showing. */
export type Beat = { step: number; sub: number };

/**
 * One progression for the whole story. Every line of every step starts at a
 * cue (linear story units, relative to the step's centre). Copy, demonstration
 * cards, overlays and the scene's actions all read their timing from here, so
 * scrolling backward, jumping or resizing always lands on the same state.
 *
 * A step is in view for u in [i - 0.5, i + 0.5); the camera holds on it for
 * u in [i - HOLD, i + HOLD]. The first line shows as the step arrives; the
 * others are spread over the hold so each action happens on a still view.
 */
export class StoryCues {
  static readonly CUES: Record<StepId, number[]> = {
    opening: [-0.5],
    find: [-0.5, -0.06, 0.16],
    evidence: [-0.5, -0.08, 0.15],
    report: [-0.5, -0.08, 0.15],
    // Start the timed build just after the camera reaches the yard.
    build: [-0.5, -0.10, 0.18],
    workflow: [-0.5, -0.14, 0.04, 0.21],
    review: [-0.5, -0.08, 0.15],
    close: [-0.5]
  };

  static get REFIT_END() { return StoryCues.cue("build", 2); }

  /** Absolute linear position where line `sub` of `step` starts. */
  static cue(step: StepId, sub: number): number {
    return STEP_IDS.indexOf(step) + StoryCues.CUES[step][sub];
  }

  static beatAt(u: number): Beat {
    const max = STEP_IDS.length - 1;
    const cu = clamp(u, 0, max);
    const step = Math.min(max, Math.floor(cu + 0.5));
    const cues = StoryCues.CUES[STEP_IDS[step]];
    let sub = 0;
    // Compare absolute cue positions, just as sceneAt does. Subtracting the
    // step can round the exact delivery cue back into the previous beat.
    for (let i = 1; i < cues.length; i += 1) if (cu >= step + cues[i]) sub = i;
    return { step, sub };
  }

  /** A linear position that shows `sub` of `step` settled (used by stills and tests). */
  static settled(step: number, sub: number): number {
    const cues = StoryCues.CUES[STEP_IDS[step]];
    const start = cues[sub];
    const end = sub + 1 < cues.length ? cues[sub + 1] : 0.5;
    return step + Math.max(start, Math.min(end - 0.02, start + 0.06 + (end - start) * 0.4));
  }

  /** The mobile refit runs during the camera hold. Its first frame is also
   * the still seen before the live canvas reaches this chapter. */
  static vignette(step: number, entry = 0): number {
    if (STEP_IDS[step] !== "build") return step;
    const start = step - HOLD;
    const released = StoryCues.REFIT_END;
    return start + (released - start) * clamp(entry);
  }
}

const cue = StoryCues.cue;

/**
 * Scene state from the eased story position `s` and the linear position `u`.
 * `out` is filled in place when given (the per-frame callers reuse one object).
 */
export function sceneAt(s: number, u: number, out?: SceneState): SceneState {
  const scene = out ?? ({ boat: { x: 0, y: 0, heading: 0, sailing: 0 } } as SceneState);
  boatAt(s, scene.boat);
  // Clear the field for the fleet, then light the three opportunities.
  scene.buoyReveal = clamp((s - 1.18) / .55);
  scene.sources = clamp((s - 1.55) / .36) * (1 - clamp((s - 2.30) / .60));
  scene.selected = clamp((u - cue("evidence", 1)) / 0.1);
  scene.marker = clamp((s - 2.35) / .48) * (1 - clamp((s - 3.4) / 0.5));
  // Report's second line chooses F01: the route draws from the chart to the shipyard.
  scene.route = clamp((u - cue("report", 1)) / 0.22);
  // Stills get the finished pose. The live stage plays the change on its own clock.
  scene.refit = u >= cue("build", 1) ? 1 : 0;
  scene.pass = clamp(s - 6);
  scene.workshop = clamp((s - 3.55) / .45) * (1 - clamp((s - 5.6) / .4));
  // Review's third line: the next decision.
  scene.nextRoute = clamp((s - 5.18) / 0.83);
  return scene;
}

/** Static scene for a step (used by vignettes and reduced motion): its last line, settled. */
export function sceneForStep(index: number): SceneState {
  // Reduced motion shows the result of the overtake, without the chase.
  if (STEP_IDS[index] === "review") return sceneAt(7, 7);
  return sceneAt(index, StoryCues.settled(index, STEP_BEATS[STEP_IDS[index]] - 1));
}

export function beatAt(u: number): Beat {
  return StoryCues.beatAt(u);
}

/** World y of the horizon / still-water line. Every layer meets here. */
export const HORIZON = 600;

/**
 * Screen transform for a parallax layer. Layer content is authored in
 * "layer space": x = worldX * depth, y = world y. The horizon lands on the
 * same screen line for every layer, so islands and hills never float.
 */
export function layerTransform(
  cam: CameraPose,
  depth: number,
  focus: { x: number; y: number },
  pointer: { x: number; y: number }
) {
  const zoom = 1 + (cam.zoom - 1) * depth;
  const horizon = focus.y + (HORIZON - cam.y) * cam.zoom;
  const px = pointer.x * 16 * (depth - 0.5);
  const py = pointer.y * 7 * (depth - 0.5);
  const tx = focus.x - cam.x * depth * zoom + px;
  const ty = horizon - HORIZON * zoom + py;
  return { tx, ty, zoom };
}

/** Project a main-layer world point to stage pixels (pointer depth ignored). */
export function projectMain(cam: CameraPose, focus: { x: number; y: number }, x: number, y: number) {
  return {
    x: focus.x + (x - cam.x) * cam.zoom,
    y: focus.y + (y - cam.y) * cam.zoom
  };
}

/**
 * Where the story sits on a page that has other content above it (the cobalt
 * hero on /en and /he). All values are document pixels.
 */
export class StoryScroll {
  /**
   * Scroll position at which the opening scene is fully in view. The story
   * root is the earliest it can be: with nothing above it this is 0, so the
   * opening scene holds until the first step transition, as before.
   */
  static firstAnchor(openingCentered: number, storyTop: number): number {
    return Math.min(openingCentered, storyTop);
  }
}

/** When the harbor header takes over from the cobalt hero's own header. */
export class HeaderReveal {
  /** The harbor header shows once the hero has scrolled up behind it. */
  static isRevealed(heroBottom: number, headerHeight: number): boolean {
    return heroBottom <= headerHeight;
  }
}

/**
 * The cobalt entrance on the cinematic stage: the first LENGTH viewport heights
 * of the story, before the opening step. As it scrolls, Sailtru's boat comes in
 * over the bottom-left corner close to the viewer, seen from astern, and sails
 * away into a hole that opens in the cobalt onto the harbor, coming to rest at
 * the opening stop, where the story path continues. Every phase is a fraction
 * of the entrance.
 */
export class CobaltArrival {
  /** Scroll length in viewport heights (the arrival track is sized from it). */
  static readonly LENGTH = 1.2;
  /** The hero copy, then the hero cards, fade away. */
  static readonly COPY: [number, number] = [0.02, 0.16];
  static readonly CARDS: [number, number] = [0.12, 0.45];
  /** The view swings from the empty cobalt onto the boat, close by, as it pulls away. */
  static readonly ENTER: [number, number] = [0, 0.14];
  /** The cobalt opens ahead of the boat, where it is sailing, and the boat sails into the opening. */
  static readonly OPEN: [number, number] = [0.12, 0.86];
  /** Radius of the opening at the end of OPEN (vmax; past the corners of any screen). */
  static readonly OPEN_RADIUS = 105;
  /** The rest of the cobalt fades; from its end the hero is gone. */
  static readonly HERO: [number, number] = [0.62, 0.92];
  /** The opening copy comes in. */
  static readonly STORY: [number, number] = [0.84, 1];
  /** The camera rises from low astern of the boat to the opening view. */
  static readonly CAMERA: [number, number] = [0.08, 1];

  /** The opening's radius (vmax): it grows slowly at first, so the boat is seen sailing into it. */
  static opening(a: number): number {
    const [from, to] = CobaltArrival.OPEN;
    return CobaltArrival.OPEN_RADIUS * Math.pow(clamp((a - from) / (to - from)), 1.2);
  }

  /** Smoothstep of `a` through a phase. */
  static ease(a: number, [from, to]: [number, number]): number {
    const x = clamp((a - from) / (to - from));
    return x * x * (3 - 2 * x);
  }

  /** How far along its entry path the boat is: under way from the first scroll, slowing to rest at the opening stop. */
  static boat(a: number): number {
    return 1 - Math.pow(1 - clamp(a), 1.7);
  }

  /** The boat's way on (0 at rest), continuous with the story path's `sailing` at the opening stop. */
  static sailing(a: number): number {
    const r = 1 - clamp(a);
    return Math.min(1, r * r * 1.6);
  }
}

/* ------------------------------------------------------------------ */
/* 3D harbor: layout and camera, in world metres                      */
/* (x = story direction, y = up, z = toward the viewer)                */
/* ------------------------------------------------------------------ */

export type XZ = { x: number; z: number };
export type BoatPose3D = { x: number; z: number; yaw: number; sailing: number };

/**
 * The 3D harbor's stretches of coast (authored x, metres). Each keeps its
 * composition and moves along +x as a whole (StoryPath.SPREAD), so the open
 * water between stops grows and nothing inside a stop changes.
 */
const REACH = { opening: -33, find: -20, evidence: -3, report: 4, shipyard: 24, town: 36 } as const;

/** An authored x moved with its stretch of coast (`anchor`), or with the coast itself (loose scenery). */
function spread(x: number, anchor: number = x): number {
  return x + (StoryPath.SPREAD - 1) * anchor;
}

const NO_PASSAGE: XZ[] = [];

/** A curve's tangent at a point may be at most this many times as long as the shorter stretch it joins. */
const TANGENT_LIMIT = 2;

/**
 * How much of the uniform Catmull-Rom tangent at `b` (between `a` and `c`) to keep. Beside a much
 * longer stretch (a stop a few metres before its passage point) the full tangent makes the curve run
 * back on itself before it goes on, and the boat turns round on it; shortened, the curve only moves forward.
 */
function tangentScale(a: XZ, b: XZ, c: XZ): number {
  const half = Math.hypot(c.x - a.x, c.z - a.z) / 2;
  // A repeated end point has no stretch on that side.
  const shortest = Math.min(Math.hypot(b.x - a.x, b.z - a.z) || Infinity, Math.hypot(c.x - b.x, c.z - b.z) || Infinity);
  return half > TANGENT_LIMIT * shortest ? (TANGENT_LIMIT * shortest) / half : 1;
}

/** Catmull-Rom through p1 → p2 at f, with p0 and p3 as neighbours (uniform, with tangents limited by tangentScale). */
function catmull(p0: XZ, p1: XZ, p2: XZ, p3: XZ, f: number, out: XZ): XZ {
  const k1 = 0.5 * tangentScale(p0, p1, p2);
  const k2 = 0.5 * tangentScale(p1, p2, p3);
  const f2 = f * f;
  const f3 = f2 * f;
  const h00 = 2 * f3 - 3 * f2 + 1;
  const h10 = f3 - 2 * f2 + f;
  const h01 = 3 * f2 - 2 * f3;
  const h11 = f3 - f2;
  out.x = h00 * p1.x + h10 * k1 * (p2.x - p0.x) + h01 * p2.x + h11 * k2 * (p3.x - p1.x);
  out.z = h00 * p1.z + h10 * k1 * (p2.z - p0.z) + h01 * p2.z + h11 * k2 * (p3.z - p1.z);
  return out;
}

/**
 * Where everything sits in the 3D harbor. The same meanings as the
 * illustrated harbor: cobalt boat = Sailtru's journey, buoys = investigation areas, cobalt
 * marker = the selected finding, route = the recommended next action,
 * dock = implementation.
 */
export class HarborLayout3D {
  static readonly REACH = REACH;
  static readonly spread = spread;

  /** The working dock's origin (dock.glb is authored around it). */
  static readonly DOCK: XZ = { x: spread(24, REACH.shipyard), z: -2 };
  /** Where the boat moors while we build (dock.glb "Berth"). */
  static readonly BERTH: XZ = { x: spread(22.4, REACH.shipyard), z: .65 };

  /** Boat stations per story step; yaw turns the bow (+x) toward (-) or away from (+) the viewer. */
  static readonly STATIONS: { x: number; z: number; yaw: number }[] = [
    { x: spread(-33, REACH.opening), z: 3.2, yaw: 0.45 },
    { x: spread(-23, REACH.find), z: 3.2, yaw: -0.1 },
    { x: spread(-6.2, REACH.evidence), z: 2.6, yaw: -0.08 },
    { x: spread(3, REACH.report), z: 3.2, yaw: -0.05 },
    { ...HarborLayout3D.BERTH, yaw: 0 },
    { x: spread(26.4, REACH.shipyard), z: 2.0, yaw: -0.08 },
    { x: 54, z: 4.5, yaw: .09 },
    { x: 66.4, z: 4.5, yaw: 0 }
  ];

  /** Intermediate points for the passage between step i and i + 1. */
  static readonly PASSAGES: Record<number, XZ[]> = {
    0: [{ x: spread(-28), z: 3.0 }],
    1: [{ x: spread(-15), z: 3.6 }],
    3: [
      { x: spread(9.5), z: 4.1 },
      { x: spread(16), z: 2.4 },
      // The approach to the berth belongs to the shipyard.
      { x: spread(19.6, REACH.shipyard), z: .95 }
    ],
    5: [{ x: 46.5, z: 4.5 }]
  };

  /** Three opportunities, separated in projection even on the phone camera. */
  static readonly SOURCE_BUOYS: XZ[] = [
    { x: -3.3, z: -.2 }, { x: 1.05, z: -2.6 }, { x: 5.8, z: -4.6 }
  ];
  static readonly MARKER: XZ = { x: 10.4, z: 1.2 };
  static readonly REEF: XZ = { x: 12, z: -1.6 };

  /** Independent tracks in world metres. Two leaders round the outside of
   * the shipyard. Sailtru passes the challenger on approach and the leader in Impact. */
  static readonly RIVALS = [
    { scale: .93, track: [
      { x: -30, z: -4.7 }, { x: -17.35, z: -12.6 }, { x: 21, z: -5.6 },
      { x: 29.5, z: 3.5 }, { x: 51, z: 5.2 }, { x: 55.3, z: -2.1 },
      { x: 59.5, z: -5.4 }, { x: 61.2, z: -6.3 }
    ] },
    { scale: .86, track: [
      { x: -39.2, z: -.4 }, { x: -24.7, z: -10.7 }, { x: 15.9, z: -7.8 },
      { x: 23, z: -.4 }, { x: 45.6, z: 3.4 }, { x: 48.1, z: .25 },
      { x: 49.25, z: -.1 }, { x: 53.5, z: 1.1 }
    ] },
    // The rest of the fleet holds its lanes as the camera follows the two
    // leaders. These tracks end well behind the camera, west of the shipyard.
    { scale: .55, track: [
      { x: -35, z: .4 }, { x: -27.7, z: -.6 }, { x: -23, z: -2 }, { x: -17, z: -2 }
    ] },
    { scale: .57, track: [
      { x: -30, z: .2 }, { x: -22.65, z: -3.6 }, { x: -18, z: -2.8 }, { x: -12, z: -3 }
    ] },
    { scale: .49, track: [
      { x: -25.7, z: -3 }, { x: -17.25, z: -1.5 }, { x: -12, z: -3.6 }, { x: -7, z: -4 }
    ] },
    { scale: .55, track: [
      { x: -39, z: 6.8 }, { x: -27, z: 7.5 }, { x: -20, z: 8 }, { x: -14, z: 8.4 }
    ] },
    { scale: .61, track: [
      { x: -33, z: 7.4 }, { x: -21.6, z: 7.9 }, { x: -14.4, z: 8.1 }, { x: -9, z: 7.8 }
    ] }
  ];

  static rivalAt(index: number, s: number, out: XZ = { x: 0, z: 0 }): XZ {
    const path = HarborLayout3D.RIVALS[index].track;
    return HarborLayout3D.along(path, clamp(s / (path.length - 1)), out);
  }

  /** Example Studio's harbor: a point among the town's houses (the client's business). */
  static readonly CLIENT = { x: spread(35.5, REACH.town), y: 6.2, z: -21 };

  /** The onward route toward the next decision, and the buoy that ends it. */
  static readonly NEXT_BUOY: XZ = { x: 74, z: 2.2 };

  /**
   * The cobalt entrance (CobaltArrival): the boat sails away from the viewer to
   * the opening stop, along the opening view (whose camera already sees it from
   * astern). Points are metres [back, left] of the stop along that view's course.
   * The first lies some nine metres ahead of the low arrival camera and a little
   * to its left (CameraRig3D.ARRIVAL), so the boat starts large, showing its stern
   * and a little of its starboard side, and settles onto the stop's heading as it
   * comes to rest. The last point before the stop also starts the story path's
   * first passage, so entry and story path are one curve.
   */
  static readonly ENTRY: [number, number][] = [
    [12.5, 0.6],
    [8, 0.3],
    [3.5, 0.15]
  ];
  /** Yaw of the entry course before the camera swings out toward the beacon. */
  static readonly ENTRY_VIEW_YAW = -68.9;

  /** A point `back` metres behind the opening stop along the entry's course and `left` metres to its left. */
  static astern(back: number, left: number): XZ {
    const s0 = HarborLayout3D.STATIONS[0];
    const yaw = (HarborLayout3D.ENTRY_VIEW_YAW * Math.PI) / 180;
    // The course (forward) on the water; its left is (fz, -fx).
    const fx = -Math.sin(yaw);
    const fz = -Math.cos(yaw);
    return { x: s0.x - back * fx + left * fz, z: s0.z - back * fz - left * fx };
  }

  /** Where the cobalt opens on the entrance: a little beyond the opening stop, so the boat sails up into the opening. */
  static readonly LANDFALL: XZ = HarborLayout3D.astern(-6, 0);

  /** The entry path, from ahead of the arrival camera to the opening stop. */
  static entry(): XZ[] {
    return [...HarborLayout3D.ENTRY.map(([back, left]) => HarborLayout3D.astern(back, left)), HarborLayout3D.astern(0, 0)];
  }

  private static readonly entryPoints: XZ[] = HarborLayout3D.entry();
  /** The fixed last entry point (the story path's first passage curves away from it). */
  private static readonly entryLast: XZ = HarborLayout3D.entryPoints[HarborLayout3D.entryPoints.length - 2];

  /** The recommended route: from the report station to the berth (the boat sails it in step 3 → 4). */
  static route(): XZ[] {
    const s = HarborLayout3D.STATIONS;
    return [{ x: s[3].x + 1.6, z: s[3].z }, ...HarborLayout3D.PASSAGES[3], { x: HarborLayout3D.BERTH.x - 2.2, z: HarborLayout3D.BERTH.z }];
  }

  static nextRoute(): XZ[] {
    const s = HarborLayout3D.STATIONS[6];
    return [{ x: s.x + 2.6, z: s.z }, { x: 63, z: 4 }, HarborLayout3D.NEXT_BUOY];
  }

  /**
   * Uniform Catmull-Rom through `points` at t ∈ [0, 1]. `before` and `after`
   * continue the curve past its ends (default: the end points themselves).
   */
  static along(points: XZ[], t: number, out: XZ = { x: 0, z: 0 }, before?: XZ, after?: XZ): XZ {
    const n = points.length - 1;
    if (n <= 0) {
      out.x = points[0].x;
      out.z = points[0].z;
      return out;
    }
    const ct = clamp(t) * n;
    const i = Math.min(Math.floor(ct), n - 1);
    const p0 = i > 0 ? points[i - 1] : (before ?? points[0]);
    const p3 = i + 2 <= n ? points[i + 2] : (after ?? points[n]);
    return catmull(p0, points[i], points[i + 1], p3, ct - i, out);
  }

  /** An angle (radians) brought into (-π, π]. */
  static wrapAngle(a: number): number {
    return Math.atan2(Math.sin(a), Math.cos(a));
  }

  /** From angle `a` toward angle `b` (radians) by `t`, the short way round. */
  static lerpAngle(a: number, b: number, t: number): number {
    return a + HarborLayout3D.wrapAngle(b - a) * t;
  }

  private static readonly path: XZ[] = [];
  private static readonly ahead: XZ = { x: 0, z: 0 };
  private static readonly behind: XZ = { x: 0, z: 0 };

  /** Boat pose from the eased story position: held at stations, sailing the passages between them. */
  static boatAt(s: number, out: BoatPose3D = { x: 0, z: 0, yaw: 0, sailing: 0 }): BoatPose3D {
    const st = HarborLayout3D.STATIONS;
    const max = st.length - 1;
    const cs = clamp(s, 0, max);
    const i = Math.min(Math.floor(cs), max - 1);
    const t = cs - i;
    const a = st[i];
    const b = st[i + 1];
    const path = HarborLayout3D.path;
    path.length = 0;
    path.push(a, ...(HarborLayout3D.PASSAGES[i] ?? NO_PASSAGE), b);
    // The first passage continues the cobalt entrance's curve through the opening stop.
    const before = i === 0 ? HarborLayout3D.entryLast : undefined;
    HarborLayout3D.along(path, t, out, before);
    const moving = Math.hypot(b.x - a.x, b.z - a.z) > 0.01;
    if (!moving) {
      out.yaw = a.yaw;
      out.sailing = 0;
      return out;
    }
    const q = HarborLayout3D.along(path, Math.min(1, t + 0.01), HarborLayout3D.ahead, before);
    const r = HarborLayout3D.along(path, Math.max(0, t - 0.01), HarborLayout3D.behind, before);
    const travel = Math.atan2(-(q.z - r.z), q.x - r.x);
    const rest = HarborLayout3D.lerpAngle(a.yaw, b.yaw, t);
    // Bow follows the course mid-passage and settles to the station's heading at each end.
    const sailing = Math.sin(t * Math.PI);
    out.yaw = HarborLayout3D.lerpAngle(rest, travel, Math.min(1, sailing * 1.6));
    out.sailing = sailing;
    return out;
  }

  /**
   * Boat pose on the cobalt entrance at arrival `a` (0 = close astern of the
   * arrival camera, 1 = at rest at the opening stop, exactly boatAt(0)).
   */
  static entryAt(a: number, out: BoatPose3D = { x: 0, z: 0, yaw: 0, sailing: 0 }): BoatPose3D {
    const points = HarborLayout3D.entryPoints;
    // Past the opening stop the curve heads for the first passage, as the story path does.
    const after = HarborLayout3D.PASSAGES[0][0];
    const p = CobaltArrival.boat(a);
    HarborLayout3D.along(points, p, out, undefined, after);
    const q = HarborLayout3D.along(points, Math.min(1, p + 0.01), HarborLayout3D.ahead, undefined, after);
    const r = HarborLayout3D.along(points, Math.max(0, p - 0.01), HarborLayout3D.behind, undefined, after);
    const travel = Math.atan2(-(q.z - r.z), q.x - r.x);
    const sailing = CobaltArrival.sailing(a);
    // The bow follows the course and settles to the opening stop's heading as the boat comes to rest.
    out.yaw = HarborLayout3D.lerpAngle(HarborLayout3D.STATIONS[0].yaw, travel, Math.min(1, sailing * 1.6));
    out.sailing = sailing;
    return out;
  }
}

export type CameraPose3D = {
  /** Look-at point (metres). */
  target: [number, number, number];
  /** Distance from the target (metres). */
  distance: number;
  /** Degrees; positive swings the camera toward +x. */
  yaw: number;
  /** Degrees above the horizon. */
  pitch: number;
};

/**
 * One camera owner for the 3D harbor: a pose per story step, eased between.
 * Close, medium and wide compositions follow meaning, and every pose moves
 * forward along +x so the camera never crosses back over itself.
 */
export class CameraRig3D {
  /** Vertical field of view (degrees). */
  static readonly FOV = 30;

  /** Desktop opening swings out from the boat's stern to frame the distant light. */
  static readonly DESKTOP: CameraPose3D[] = [
    { target: [spread(-28, REACH.opening), 3.1, 2.2], distance: 33, yaw: -51, pitch: 3.7 },
    { target: [-26, 2.2, -1.6], distance: 44, yaw: -6, pitch: 18 },
    { target: [-2.65, 3.4, .2], distance: 40, yaw: -12, pitch: 6.4 },
    // Report: high and wide over the whole recommended route, from the chart out to the shipyard.
    { target: [spread(7.4, REACH.report), 0.6, 0.8], distance: 46, yaw: -6, pitch: 10 },
    // Build: the boat at its berth on the left, the workshop and repair slip in view.
    { target: [spread(24.6, REACH.shipyard), 3.85, -2.4], distance: 37, yaw: -15, pitch: 9 },
    // Custom systems: the lit workshop, with the refitted boat sailing past the quay in front of it.
    { target: [spread(27, REACH.shipyard), 3.4, -4], distance: 37, yaw: 14, pitch: 7 },
    // Review: the boat at the client's harbor, the town above and the next decision's buoy ahead.
    { target: [56.7, 3.1, 1.8], distance: 44, yaw: 6, pitch: 12 },
    { target: [64.5, 3.2, 1.6], distance: 44, yaw: -10, pitch: 12 }
  ];

  /**
   * Phone vignettes: each is a still (or the live opening), so poses are
   * chosen per composition — the subject centred and large enough to read.
   */
  static readonly MOBILE: CameraPose3D[] = [
    { target: [spread(-32.6, REACH.opening), 3.4, 3.2], distance: 25, yaw: -50, pitch: 3.8 },
    { target: [-26, 2.3, -1.6], distance: 37, yaw: -6, pitch: 19 },
    { target: [-1.6, 3.2, .7], distance: 31, yaw: -9, pitch: 5 },
    { target: [spread(11), 0.8, 0.6], distance: 54, yaw: -20, pitch: 22 },
    { target: [spread(24.4, REACH.shipyard), 4.25, -2.4], distance: 34, yaw: -13, pitch: 9 },
    { target: [spread(28.4, REACH.shipyard), 3.8, -4.4], distance: 22, yaw: 9, pitch: 8 },
    { target: [56.5, 3.3, 1.6], distance: 42, yaw: 3, pitch: 12 },
    { target: [64.4, 3.3, 1.6], distance: 42, yaw: -4, pitch: 12 }
  ];

  /**
   * The cobalt entrance's view: low, a few metres astern and to starboard of the
   * boat's first entry point, looking along its course just to the right of the
   * opening stop, with a wider lens, so the boat sits large in the bottom-left in
   * real perspective. The camera rises and pulls back from here to the opening
   * pose (CobaltArrival.CAMERA) while the boat sails away from it.
   */
  static readonly ARRIVAL: CameraPose3D = CameraRig3D.standing(HarborLayout3D.astern(21.5, -1.6), 3, HarborLayout3D.ENTRY_VIEW_YAW - 12, 2, 22);
  /** The arrival view's vertical field of view (degrees); it narrows to FOV by the opening stop. */
  static readonly ARRIVAL_FOV = 42;

  /** The pose of a camera standing at `at`, `height` metres up, looking along `yaw` and `pitch` at a target `distance` ahead. */
  static standing(at: XZ, height: number, yaw: number, pitch: number, distance: number): CameraPose3D {
    const y = (yaw * Math.PI) / 180;
    const p = (pitch * Math.PI) / 180;
    return {
      target: [at.x - Math.sin(y) * Math.cos(p) * distance, height - Math.sin(p) * distance, at.z - Math.cos(y) * Math.cos(p) * distance],
      distance,
      yaw,
      pitch
    };
  }

  static poseAt(s: number, poses: CameraPose3D[], out?: CameraPose3D): CameraPose3D {
    const max = poses.length - 1;
    const cs = clamp(s, 0, max);
    const i = Math.min(Math.floor(cs), max - 1);
    const pose = CameraRig3D.blend(poses[i], poses[i + 1], cs - i, out);
    // Look down into the two lanes as the boats draw level so the
    // leader stays visible above the near sail, then return to the horizon.
    if (cs > 6) pose.pitch += 14 * Math.sin((cs - 6) * Math.PI) ** 2;
    return pose;
  }

  /** A pose between two poses (`out` may be either of them). */
  static blend(a: CameraPose3D, b: CameraPose3D, t: number, out: CameraPose3D = { target: [0, 0, 0], distance: 1, yaw: 0, pitch: 0 }): CameraPose3D {
    out.target[0] = lerp(a.target[0], b.target[0], t);
    out.target[1] = lerp(a.target[1], b.target[1], t);
    out.target[2] = lerp(a.target[2], b.target[2], t);
    // Distance interpolates geometrically so close-to-wide changes feel even.
    out.distance = Math.exp(lerp(Math.log(a.distance), Math.log(b.distance), t));
    out.yaw = lerp(a.yaw, b.yaw, t);
    out.pitch = lerp(a.pitch, b.pitch, t);
    return out;
  }

  /** Camera position for a pose. */
  static position(pose: CameraPose3D, out: [number, number, number] = [0, 0, 0]): [number, number, number] {
    const yaw = (pose.yaw * Math.PI) / 180;
    const pitch = (pose.pitch * Math.PI) / 180;
    const d = pose.distance;
    out[0] = pose.target[0] + Math.sin(yaw) * Math.cos(pitch) * d;
    out[1] = pose.target[1] + Math.sin(pitch) * d;
    out[2] = pose.target[2] + Math.cos(yaw) * Math.cos(pitch) * d;
    return out;
  }

  /**
   * How much farther to stand back for a viewport, so the subject keeps its
   * size relative to the free area beside the copy (short and narrow screens).
   */
  static distanceScale(freeWidth: number, height: number): number {
    const aspect = freeWidth / Math.max(1, height);
    // Keep the boat and beacon clear of the copy on tall, narrow screens.
    const limit = clamp(.4 / Math.max(.1, aspect), 1.45, 2.15);
    return clamp(0.62 / Math.max(0.2, aspect), 0.9, limit);
  }
}

/** Play through the build even when the reader stops scrolling. A long
 * jump skips the effect, and a fast exit finishes it before the next shot. */
export function advanceRefit(previous: number, u: number, dt: number, snap: boolean) {
  const building = u >= cue("build", 1);
  if (u <= 4 - HOLD || u >= 4.5 || (snap && previous > 0)) return building ? 1 : 0;
  if (!building) return Math.min(clamp(previous - dt / .38), clamp((u - (4 - HOLD)) / .12));
  return Math.max(clamp(previous + dt / .64), clamp((u - (4 + HOLD)) / (.5 - HOLD)));
}

// Three quick beats: wind up, lengthen the hull, then snap the rig upright.
function beat(t: number, start: number, end: number) {
  const x = clamp((t - start) / (end - start));
  return x * x * (3 - 2 * x);
}

export function boatLengthScale(refit: number) {
  if (refit === 0 || refit === 1) return .76 + .60 * refit;
  return .76 + .34 * beat(refit, .15, .28) + .26 * beat(refit, .38, .51)
    + .08 * Math.sin(2 * Math.PI * clamp((refit - .51) / .38));
}

export function boatHeightScale(refit: number) {
  if (refit === 0 || refit === 1) return .76 + .44 * refit;
  return .76 - .09 * beat(refit, 0, .14) + .27 * beat(refit, .28, .39)
    + .26 * beat(refit, .47, .62) + .10 * Math.sin(2 * Math.PI * clamp((refit - .52) / .43));
}
