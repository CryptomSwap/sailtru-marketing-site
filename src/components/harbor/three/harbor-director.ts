import * as THREE from "three";
import { HarborTheme } from "../harbor-theme";
import { CameraRig3D, CobaltArrival, CraneMotion3D, HarborLayout3D, StoryPath, type BoatPose3D, type CameraPose3D } from "../story-model";
import { HarborSky, HarborWater, HarborWave, LighthouseBeam, RouteRibbon, WaterDecal } from "./harbor-effects";
import type { HarborAnchor, HarborFrame, ScreenPoint } from "./stage-types";
import { ToonKit } from "./toon";
import { Submersion } from "./submersion";
import { Sailcloth } from "./sailcloth";

export type HarborModels = {
  sailboat: THREE.Object3D;
  boats: THREE.Object3D;
  buoy: THREE.Object3D;
  lighthouse: THREE.Object3D;
  dock: THREE.Object3D;
  terrain: THREE.Object3D;
  props: THREE.Object3D;
};

type Floater = { group: THREE.Object3D; x: number; z: number; phase: number; amp: number; baseYaw: number };
/** A harbour neighbour drifting a slow loop around its mooring (rx, rz metres; speed rad/s, its sign the direction). */
type Drifter = { holder: THREE.Object3D; float: Floater; x: number; z: number; rx: number; rz: number; speed: number; phase: number };

const tmp = new THREE.Vector3();
const tmp2 = new THREE.Vector3();
const spread = HarborLayout3D.spread;
const REACH = HarborLayout3D.REACH;

function smooth(x: number) {
  const c = THREE.MathUtils.clamp(x, 0, 1);
  return c * c * (3 - 2 * c);
}

/** Find a node by name in a Blender scene and clone it (materials are converted afterwards). */
function part(source: THREE.Object3D, name: string): THREE.Object3D {
  const node = source.getObjectByName(name);
  if (!node) throw new Error(`harbor model is missing ${name}`);
  const copy = node.clone(true);
  copy.position.set(0, 0, 0);
  copy.rotation.set(0, 0, 0);
  copy.scale.set(1, 1, 1);
  return copy;
}

/** True when the mesh or one of its ancestors has a name matching `re`. */
function within(node: THREE.Object3D | null, re: RegExp): boolean {
  for (let n = node; n; n = n.parent) if (re.test(n.name)) return true;
  return false;
}

function lerpAngle(a: number, b: number, t: number) {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}

/**
 * Builds the 3D harbor from the Blender models and updates it from the one
 * shared story state. It owns no clock and no scroll: every frame is a pure
 * function of the HarborFrame it is given.
 */
export class HarborDirector {
  readonly root = new THREE.Group();
  private readonly water = new HarborWater();
  private readonly submersion = new Submersion();
  private readonly sky: HarborSky;
  private readonly route = new RouteRibbon(HarborLayout3D.route(), { width: 0.9, dash: 1.1 });
  private readonly nextRoute = new RouteRibbon(HarborLayout3D.nextRoute(), { width: 0.7, dash: 1.0, opacity: 0.8 });

  private readonly boat = new THREE.Group();
  private readonly cloth = new Sailcloth();
  private readonly boatBob = new THREE.Group();
  private readonly boatWake: THREE.Mesh;
  private readonly boatCrate: THREE.Object3D;
  /** The boom (pivot at the gooseneck) and the mainsail it carries. */
  private readonly boom: THREE.Object3D | undefined;
  private readonly mainsail: THREE.Object3D | undefined;

  private readonly sources: Floater[] = [];
  private readonly sourcePings: THREE.Mesh[] = [];
  private readonly marker: Floater;
  private readonly markerLight = WaterDecal.glow(2.2);
  /** The marker's band turns from ink to the accent when its finding is selected. */
  private readonly markerBand: THREE.MeshToonMaterial;
  private readonly markerRings: THREE.Mesh[] = [];
  private readonly nextBuoy: Floater;
  private readonly floaters: Floater[] = [];

  private readonly dock: THREE.Object3D;
  private readonly slew: THREE.Object3D;
  private readonly trolley: THREE.Object3D;
  private readonly hook: THREE.Object3D;
  private readonly hookMaterial: THREE.MeshToonMaterial;
  private readonly crate: THREE.Object3D;
  private readonly cable: THREE.Mesh;
  private readonly crateRest = new THREE.Vector3();
  private readonly deliverySocket = new THREE.Vector3();
  private readonly windowMaterials: THREE.MeshToonMaterial[] = [];
  private readonly windowGlows: THREE.Sprite[] = [];
  private readonly workshopFocus: THREE.Object3D;

  private readonly beam = new LighthouseBeam(36, 4.3);
  private readonly beacon = new THREE.Vector3();
  private readonly beamAxis = new THREE.Vector3(1, 0, 0);
  private readonly halo = WaterDecal.glow(9, 0.65);

  private readonly socket: THREE.Object3D;

  /** Sailtru's boat alone, for the overlay that carries it across the cobalt entrance. */
  private readonly overlay = new THREE.Scene();
  /** On the cobalt nothing hides the keel, so the overlay is cut at the water (a little under the foam and wake). */
  private readonly waterline = [new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)];
  private boatSwell = 0;
  private readonly drifters: Drifter[] = [];

  /** Sailtru's hull from above (boat metres, bow +x, starboard +z): where the arrival view looks past it. */
  private static readonly HULL_OUTLINE: [number, number][] = [
    [2.42, 0],
    [1.7, 0.55],
    [0, 0.95],
    [-2.05, 0.65],
    [-2.05, -0.65],
    [0, -0.95],
    [1.7, -0.55]
  ];
  /** The arrival view's swing off the boat, for the viewport it was worked out for. */
  private readonly swing = { height: -1, focusX: -1, angle: 0 };
  private readonly swingXYZ: [number, number, number] = [0, 0, 0];
  private readonly swingPose: BoatPose3D = { x: 0, z: 0, yaw: 0, sailing: 0 };

  /** Per-frame scratch: poses and colours are reused, never allocated in update(). */
  private readonly pose: CameraPose3D = { target: [0, 0, 0], distance: 1, yaw: 0, pitch: 0 };
  private readonly camXYZ: [number, number, number] = [0, 0, 0];
  private readonly boatPose: BoatPose3D = { x: 0, z: 0, yaw: 0, sailing: 0 };
  private readonly inkColor = new THREE.Color(HarborTheme.INK);
  private readonly accentColor = new THREE.Color(HarborTheme.ACCENT);
  private readonly glassColor = new THREE.Color(HarborTheme.INK).lerp(new THREE.Color("#5a6170"), 0.4);
  private readonly warmColor = new THREE.Color(HarborTheme.WINDOW_LIT);

  /** The live camera's damped position and look-at point, and this frame's goals. */
  private readonly camPos = new THREE.Vector3();
  private readonly camLook = new THREE.Vector3();
  private readonly camGoal = new THREE.Vector3();
  private readonly lookGoal = new THREE.Vector3();
  private camLive = false;

  private readonly rivals: {
    holder: THREE.Group; bob: THREE.Group; masthead: THREE.Object3D; wake: THREE.Mesh; phase: number;
  }[] = [];
  private readonly farLight: THREE.Object3D;
  private readonly farLamp = new THREE.Vector3();
  private readonly farBeam = new LighthouseBeam(36, 4.3);
  private readonly reflection = new THREE.Vector3();
  private readonly clientFocus = new THREE.Object3D();

  constructor(models: HarborModels) {
    this.sky = new HarborSky();
    this.root.add(this.submersion.mesh, this.sky.mesh, this.water.mesh, this.route.mesh, this.nextRoute.mesh);

    const hemi = new THREE.HemisphereLight("#99baff", "#4263bb", 0.64);
    const key = new THREE.DirectionalLight("#cce7ff", 1.45);
    key.position.set(26, 35, 18);
    this.root.add(hemi, key, key.target);
    // The overlay is lit like the harbor, so the boat on the cobalt is the boat in the harbor.
    const overlayKey = key.clone();
    this.overlay.add(hemi.clone(), overlayKey, overlayKey.target);

    const accent = ToonKit.toon(HarborTheme.ACCENT);
    const ink = ToonKit.toon(HarborTheme.INK);

    // Sailtru's boat: the investigation and delivery journey.
    const sailboat = models.sailboat.clone(true);
    const hull = new THREE.MeshPhongMaterial({
      color: "#287ff5", emissive: "#053ba8", specular: "#81b7ff", shininess: 42
    });
    const lowerHull = new THREE.MeshPhongMaterial({
      color: "#48bcff", emissive: "#1158ad", specular: "#b0e7ff", shininess: 32
    });
    const canopy = new THREE.MeshPhongMaterial({
      color: "#133667", emissive: "#031432", specular: "#96d8ff", shininess: 55
    });
    ToonKit.prepare(sailboat, {
      pick: (name) => {
        if (name === "pal_cobalt") return hull;
        if (name === "pal_sail") return this.cloth.primary;
        if (name === "pal_swell") return lowerHull;
        if (name === "pal_glass") return canopy;
      }
    });
    this.boom = sailboat.getObjectByName("Boom");
    this.mainsail = sailboat.getObjectByName("Mainsail");
    this.boatBob.add(sailboat);
    this.boat.add(WaterDecal.shadow(6.8, 2.8, 0.5));
    const foam = WaterDecal.foam(6.4, 2.6, 0.43);
    this.boat.add(foam);
    // The wake spreads astern from the transom, so it reads from behind the boat as well as from the side.
    this.boatWake = WaterDecal.wake(6.5, 3.4, 0);
    this.boatWake.position.x = -1.9;
    this.boat.add(this.boatWake, this.boatBob);
    this.root.add(this.boat);

    // The built change, carried by the crane and then by the boat.
    const crateSource = models.dock.getObjectByName("CraneCrate")!;
    this.boatCrate = crateSource.clone(true);
    this.boatCrate.position.set(0, 0, 0);
    ToonKit.prepare(this.boatCrate, { pick: (name) => (name === "pal_cobalt" ? accent : undefined) });
    this.socket = sailboat.getObjectByName("CrateSocket") ?? sailboat;
    this.socket.add(this.boatCrate);
    // Fixed berth target, independent of the boat's later sailing or entrance.
    this.boat.updateMatrixWorld(true);
    this.socket.getWorldPosition(this.deliverySocket);
    this.boat.worldToLocal(this.deliverySocket);
    this.deliverySocket.add(new THREE.Vector3(HarborLayout3D.BERTH.x, 0, HarborLayout3D.BERTH.z));
    this.boatCrate.visible = false;

    // Evidence sources and the selected finding.
    HarborLayout3D.SOURCE_BUOYS.forEach((p, i) => {
      const f = this.buoy(models.buoy, p.x, p.z, ink, 1.05);
      f.phase = i * 1.7;
      this.sources.push(f);
      const ping = this.ring(1.0, 1.25, HarborTheme.SIGNAL);
      this.root.add(ping);
      this.sourcePings.push(ping);
    });
    this.markerBand = ink.clone();
    this.marker = this.buoy(models.buoy, HarborLayout3D.MARKER.x, HarborLayout3D.MARKER.z, this.markerBand, 1.2);
    this.markerLight.position.y = 1.63;
    this.marker.group.add(this.markerLight);
    for (const [inner, outer] of [
      [1.2, 1.42],
      [1.9, 2.02]
    ]) {
      const ring = this.ring(inner, outer, HarborTheme.SIGNAL);
      ring.position.set(HarborLayout3D.MARKER.x, 0.07, HarborLayout3D.MARKER.z);
      this.root.add(ring);
      this.markerRings.push(ring);
    }
    this.nextBuoy = this.buoy(models.buoy, HarborLayout3D.NEXT_BUOY.x, HarborLayout3D.NEXT_BUOY.z, ink, 1.1);

    // The working dock.
    this.dock = models.dock.clone(true);
    this.dock.position.set(HarborLayout3D.DOCK.x, 0, HarborLayout3D.DOCK.z);
    this.hookMaterial = ink.clone();
    ToonKit.prepare(this.dock, {
      pick: (name, mesh) => {
        if (name === "pal_cobalt") return accent;
        if (name === "pal_glass" && within(mesh, /^WorkshopWindow/)) {
          const m = new THREE.MeshToonMaterial({ color: this.glassColor.clone(), gradientMap: ToonKit.gradientMap() });
          this.windowMaterials.push(m);
          return m;
        }
        if (name === "pal_ink" && within(mesh, /^CraneHook/)) return this.hookMaterial;
        return undefined;
      }
    });
    this.root.add(this.dock);
    this.slew = this.dock.getObjectByName("CraneSlew")!;
    this.trolley = this.dock.getObjectByName("CraneTrolley")!;
    this.hook = this.dock.getObjectByName("CraneHook")!;
    this.crate = this.dock.getObjectByName("CraneCrate")!;
    this.crateRest.copy(this.crate.position);
    this.workshopFocus = this.dock.getObjectByName("WorkshopFocus") ?? this.dock;
    this.cable = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1, 0.035), ToonKit.glow(HarborTheme.INK));
    this.dock.add(this.cable);
    for (const name of ["WorkshopWindow_0", "WorkshopWindow_1"]) {
      const node = this.dock.getObjectByName(name);
      if (!node) continue;
      const glow = WaterDecal.glow(3.2, 0);
      glow.position.copy(node.position).add(new THREE.Vector3(0, 0, 0.5));
      this.dock.add(glow);
      this.windowGlows.push(glow);
    }
    const quayLamp = this.dock.getObjectByName("QuayLamp");
    if (quayLamp) {
      const g = WaterDecal.glow(1.4, 0.55);
      quayLamp.getWorldPosition(g.position);
      this.dock.worldToLocal(g.position);
      g.position.y += 3.86;
      this.dock.add(g);
    }

    // Keep the tower, the light cone and the sea reflection in one coordinate frame.
    const lighthouse = models.lighthouse.clone(true);
    const tower = ToonKit.toon("#dfedff").clone();
    tower.emissive.set("#243a57");
    const windows = ToonKit.glow(HarborTheme.WINDOW_LIT);
    ToonKit.prepare(lighthouse, { pick: (name) => {
      if (name === "pal_glass") return windows;
      if (name === "pal_cream" || name === "pal_white") return tower;
    } });
    lighthouse.position.set(spread(8), 0, -27);
    lighthouse.scale.setScalar(1.58);
    const lamp = lighthouse.getObjectByName("LighthouseLamp")!;
    lamp.getWorldPosition(this.beacon);
    // The light beyond the headland comes into view after the shipyard.
    this.farLight = lighthouse.clone(true);
    this.farLight.position.set(103, 0, -24);
    const farLamp = this.farLight.getObjectByName("LighthouseLamp")!;
    farLamp.getWorldPosition(this.farLamp);
    farLamp.add(this.farBeam.group, WaterDecal.glow(8, .68), WaterDecal.glow(3.4, 1));
    this.root.add(this.farLight);
    lamp.add(this.beam.group, this.halo, WaterDecal.glow(3.4, 1));
    this.root.add(lighthouse);

    // Land: headland, town, the far ridge, islets, reef and rocks.
    const terrain = models.terrain;
    const place = (node: THREE.Object3D, x: number, y: number, z: number, s = 1, yaw = 0) => {
      ToonKit.prepare(node, { outline: false, pick: (name) => name === "pal_glass" ? windows : undefined });
      node.position.set(x, y, z);
      node.scale.setScalar(s);
      node.rotation.y = yaw;
      this.root.add(node);
      return node;
    };
    place(part(terrain, "Headland"), spread(-47, REACH.opening), 0, -13, 1.15, 0.1);
    place(part(terrain, "TownHill"), spread(37, REACH.town), 0, -25, 1.1);
    // The far ridge stretches with the coast it backs.
    const ridge = place(part(terrain, "FarRidge"), spread(6), -0.3, -100, 2.2);
    ridge.scale.x *= StoryPath.SPREAD;
    ridge.scale.y = 0.9;
    place(part(terrain, "Islet_A"), spread(-27), 0, -15, 1.2);
    place(part(terrain, "Islet_B"), spread(54, REACH.town), 0, -15, 1.3);
    place(part(terrain, "Reef"), HarborLayout3D.REEF.x, 0, HarborLayout3D.REEF.z, 1.3);
    const props = models.props;
    // A rock on the headland point, behind the boat's way in on the cobalt entrance.
    const point = spread(-47.2, REACH.opening);
    place(part(props, "Rock_C"), point, 0, -3.2, 1.3, 0.4);
    // Foreground rocks: the near layer of the opening composition.
    place(part(props, "Rock_A"), spread(-27.5, REACH.opening), 0, 10.5, 1.0, 0.7);
    place(part(props, "Rock_B"), spread(-26, REACH.opening), 0, 11.6, 0.7, 2.4);
    place(part(props, "Rock_A"), spread(-27), 0, -9.5, 1.0, 1.1);
    place(part(props, "Rock_B"), spread(14.5), 0, -14.2, 1.1);
    place(part(props, "Rock_A"), spread(48, REACH.town), 0, -8.2, 0.9, 2.2);
    for (const [x, z, w, d] of [
      [point, -3.2, 6, 3.2],
      [spread(-27), -4.5, 3.4, 2.2],
      [spread(-27, REACH.opening), 11, 4.6, 3.2],
      [spread(14.5), -14.2, 3.2, 2.2],
      [HarborLayout3D.REEF.x, HarborLayout3D.REEF.z, 6.8, 3.4]
    ]) {
      const f = WaterDecal.foam(w, d, 0.18);
      f.position.set(x, 0.05, z);
      this.root.add(f);
    }

    // Harbour neighbours: never cobalt. They bob, and drift slow loops around their moorings.
    const boats = models.boats;
    const boatMaterials = {
      pick: (name: string) => name === "pal_sail" ? this.cloth.distant : undefined
    };
    const neighbour = (name: string, x: number, z: number, loop: { rx: number; rz: number; speed: number; phase: number }, s = 1) => {
      const node = part(boats, name);
      ToonKit.prepare(node, boatMaterials);
      node.scale.setScalar(s);
      const g = new THREE.Group();
      g.add(node);
      const shadow = WaterDecal.shadow(4.6 * s, 2 * s, 0.4);
      const holder = new THREE.Group();
      holder.add(shadow, g);
      holder.position.set(x, 0, z);
      this.root.add(holder);
      const float = { group: g, x, z, phase: x * 0.37, amp: 1, baseYaw: 0 };
      this.floaters.push(float);
      this.drifters.push({ holder, float, x, z, ...loop });
    };
    // Sail the same two rivals through every shot.
    HarborLayout3D.RIVALS.forEach((p, i) => {
      const node = part(boats, "SmallSloop");
      ToonKit.prepare(node, boatMaterials);
      node.scale.setScalar(p.scale);
      const bob = new THREE.Group();
      bob.add(node);
      const holder = new THREE.Group();
      holder.add(WaterDecal.shadow(4.6 * p.scale, 2 * p.scale, 0.4), WaterDecal.foam(4.4 * p.scale, 1.9 * p.scale, 0.2), bob);
      this.root.add(holder);
      const masthead = node.getObjectByName("SmallMasthead") ?? node;
      const wake = WaterDecal.wake(8.5 * p.scale, 2.6 * p.scale, .6);
      wake.position.x = -2 * p.scale;
      holder.add(wake);
      this.rivals.push({ holder, bob, masthead, wake, phase: 0.8 + i * 1.3 });
    });

    // The client’s harbor sits on the hill behind the quay.
    this.clientFocus.position.set(HarborLayout3D.CLIENT.x, HarborLayout3D.CLIENT.y, HarborLayout3D.CLIENT.z);
    this.root.add(this.clientFocus);

    neighbour("Dinghy", spread(16.6), -1.7, { rx: 1.6, rz: 0.7, speed: -0.06, phase: 1.3 });

  }

  private buoy(source: THREE.Object3D, x: number, z: number, band: THREE.Material, scale: number): Floater {
    const node = source.clone(true);
    ToonKit.prepare(node, { outline: false, pick: (name) => (name === "pal_band" ? band : undefined) });
    node.scale.setScalar(scale);
    const g = new THREE.Group();
    g.add(node);
    const holder = new THREE.Group();
    holder.add(WaterDecal.shadow(2.2 * scale, 2.2 * scale, 0.35), WaterDecal.foam(2.1 * scale, 2.1 * scale, 0.22), g);
    holder.position.set(x, 0, z);
    this.root.add(holder);
    const f = { group: g, x, z, phase: x, amp: 1.4, baseYaw: 0 };
    this.floaters.push(f);
    return f;
  }

  private ring(inner: number, outer: number, color: string) {
    const geometry = new THREE.RingGeometry(inner, outer, 48);
    geometry.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false }));
    mesh.renderOrder = 2;
    return mesh;
  }

  /**
   * Update everything for one frame and place the camera. With `damp`, the
   * camera eases toward the pose (frame-rate independent) and the remaining
   * distance is returned; without it (first frame, stills) the camera is placed
   * exactly and the live camera's damping state is left untouched.
   */
  update(
    frame: HarborFrame,
    camera: THREE.PerspectiveCamera,
    width: number,
    height: number,
    poses: CameraPose3D[],
    mirror: boolean,
    damp?: { dt: number; lambda: number; snap?: boolean }
  ): number {
    const t = frame.ambient;
    const { scene } = frame;
    const arrival = frame.arrival ?? 1;
    const standBack = CameraRig3D.distanceScale(frame.freeWidth, height);

    // Camera: the step's pose and the viewport's framing (rising from the low arrival view during the
    // cobalt entrance, which needs no stand-back: it is framed on the boat), then a restrained pointer offset.
    const pose = CameraRig3D.poseAt(frame.s, poses, this.pose);
    pose.distance *= standBack;
    const opened = arrival < 1 ? CobaltArrival.ease(arrival, CobaltArrival.CAMERA) : 1;
    if (arrival < 1) CameraRig3D.blend(CameraRig3D.ARRIVAL, pose, opened, pose);
    this.lookGoal.set(pose.target[0], pose.target[1], pose.target[2]);
    pose.yaw += frame.pointer.x * (mirror ? -1.6 : 1.6);
    pose.pitch -= frame.pointer.y * 0.8;
    this.camGoal.fromArray(CameraRig3D.position(pose, this.camXYZ));
    // Move along the final bearing, easing the lens down to just above
    // the crests. Once the meniscus covers the view, continue below sea level.
    const dive = frame.dive ?? 0;
    const approach = smooth(dive / .57);
    if (dive > 0) {
      this.camGoal.lerp(this.lookGoal, .36 * approach);
      this.camGoal.y = THREE.MathUtils.lerp(this.camGoal.y, .48, approach) - 7 * smooth((dive - .55) / .45);
      this.lookGoal.y -= approach * (pose.target[1] + pose.distance * .085);
    }
    const fov = THREE.MathUtils.lerp(CameraRig3D.ARRIVAL_FOV, CameraRig3D.FOV, opened) + 8 * approach;
    if (arrival < 1) {
      // At the top of the page the view is swung off the boat (right, and up a little); the first
      // scroll swings it back, so the boat comes in over the bottom-left corner, close and large.
      const swing = (1 - CobaltArrival.ease(arrival, CobaltArrival.ENTER)) * this.entrySwing(height, frame.focus.x);
      if (swing > 0) this.swingLook(swing, swing * 0.5);
    }
    let rest = 0;
    if (damp && this.camLive && !damp.snap) {
      // Scroll progress is already damped. Keep the lens with the hull on long crossings.
      const follow = damp.lambda + 25 * smooth(frame.s * 5);
      this.dampTo(this.camPos, this.camGoal, follow, damp.dt);
      this.dampTo(this.camLook, this.lookGoal, follow, damp.dt);
      rest = Math.max(this.camPos.distanceTo(this.camGoal), this.camLook.distanceTo(this.lookGoal));
      if (rest < 0.002) {
        this.camPos.copy(this.camGoal);
        this.camLook.copy(this.lookGoal);
      }
      camera.position.copy(this.camPos);
      camera.lookAt(this.camLook);
    } else {
      if (damp) {
        // A live frame that snaps (first frame, resize, jump without motion) restarts the damping from the pose.
        this.camPos.copy(this.camGoal);
        this.camLook.copy(this.lookGoal);
        this.camLive = true;
      }
      camera.position.copy(this.camGoal);
      camera.lookAt(this.lookGoal);
    }
    camera.fov = fov;
    camera.aspect = width / Math.max(1, height);
    camera.setViewOffset(width, height, (width / 2 - frame.focus.x) * (1 - approach), (height / 2 - frame.focus.y) * (1 - approach), width, height);
    this.submersion.update(dive, t, camera.aspect);
    camera.updateProjectionMatrix();

    this.sky.update(camera, t);

    // The boat sails the story (on the entrance, its way in to the opening stop); the swell and the wind are ambient.
    const b = arrival < 1 ? HarborLayout3D.entryAt(arrival, this.boatPose) : HarborLayout3D.boatAt(frame.s, this.boatPose);
    // Read position and heading from the same curve on forward and reverse scroll.
    for (let i = 0; i < this.rivals.length; ++i) {
      const rival = this.rivals[i];
      const phase = t * .34 + rival.phase;
      const {x, z} = HarborLayout3D.rivalAt(i, frame.s, tmp);
      HarborLayout3D.rivalAt(i, frame.s + .035, tmp2);
      HarborLayout3D.rivalAt(i, frame.s - .035, tmp);
      const heading = Math.atan2(tmp.z - tmp2.z, tmp2.x - tmp.x);
      rival.holder.position.set(x + .37 * Math.sin(phase), 0, z + .19 * Math.cos(phase));
      rival.holder.rotation.y = heading + .038 * Math.sin(phase);
      rival.bob.position.y = HarborWave.height(x, z, t) * .92;
      rival.bob.rotation.x = Math.sin(t * .94 + rival.phase) * .046 - .055;
      rival.bob.rotation.z = Math.sin(t * .81 + rival.phase) * .026;
      (rival.wake.material as THREE.MeshBasicMaterial).opacity = .46 + .17 * b.sailing + .055 * Math.sin(phase);
    }
    // The search beam settles on the selected buoy, then resumes its sweep
    // as the route takes over. The same cue runs backwards when scrolling up.
    const lock = smooth(scene.marker);
    const sweep = 0.88 + 0.98 * Math.sin(t * 0.38);
    tmp.set(-Math.cos(sweep), -0.075, Math.sin(sweep));
    tmp2.set(HarborLayout3D.MARKER.x, 0, HarborLayout3D.MARKER.z).sub(this.beacon).normalize();
    tmp.lerp(tmp2, lock).normalize();
    const catchLight = smooth((frame.s - .25) / .7) * (1 - smooth((frame.s - 1) / .56));
    tmp2.copy(this.rivals[0].holder.position);
    tmp2.y = 3;
    tmp.lerp(tmp2.sub(this.beacon).normalize(), catchLight).normalize();
    this.beam.group.quaternion.setFromUnitVectors(this.beamAxis, tmp);
    const power = .56 + .18 * Math.cos(t * .76) + .22 * lock;
    this.halo.material.opacity = power;
    // Delay the foreground markers until the camera has cleared the opening.
    const reveal = smooth(scene.buoyReveal);
    for (const source of this.sources) {
      source.group.parent!.position.y = (reveal - 1) * 3.5;
    }
    const rounding = smooth((frame.s - 4.55) / 1.05);
    this.farLight.visible = frame.s > 4.65;
    this.farBeam.group.quaternion.setFromUnitVectors(this.beamAxis, tmp.set(-Math.cos(sweep), -.08, Math.sin(sweep)).normalize());
    this.reflection.copy(this.beacon).lerp(this.farLamp, rounding);
    this.water.update(t, camera, this.reflection, b, power + .2 * rounding);

    const swell = HarborWave.height(b.x, b.z, t);
    this.boatSwell = swell;
    this.boat.position.set(b.x, 0, b.z);
    this.boat.rotation.y = b.yaw;
    this.boatBob.position.y = swell * 0.9 + Math.sin(t * 1.3) * 0.035;
    this.boatBob.rotation.x = Math.sin(t * 0.9) * 0.035 - b.sailing * 0.07;
    this.boatBob.rotation.z = Math.sin(t * 1.1 + 1) * 0.022;
    (this.boatWake.material as THREE.MeshBasicMaterial).opacity = (.29 + b.sailing * .61) * (1 - scene.mainDown);
    this.updateRig(scene.mainDown, scene.boomOut, t);

    // Harbour neighbours drift their loops on the ambient clock alone, so scrolling never moves them.
    for (const n of this.drifters) {
      const a = t * n.speed + n.phase;
      const x = n.x + Math.cos(a) * n.rx;
      const z = n.z + Math.sin(a) * n.rz;
      n.holder.position.set(x, 0, z);
      // Bow along the loop's tangent.
      n.holder.rotation.y = Math.atan2(-Math.cos(a) * n.rz * n.speed, -Math.sin(a) * n.rx * n.speed);
      n.float.x = x;
      n.float.z = z;
    }
    for (const f of this.floaters) {
      f.group.position.y = HarborWave.height(f.x, f.z, t) * 0.9;
      f.group.rotation.x = Math.sin(t * 1.2 + f.phase) * 0.05 * f.amp;
      f.group.rotation.z = Math.sin(t * 0.95 + f.phase * 1.3) * 0.045 * f.amp;
    }

    // Pulse the three source buoys together with the investigation cue.
    this.sourcePings.forEach((ping, i) => {
      const src = HarborLayout3D.SOURCE_BUOYS[i];
      const cycle = (t * 0.45 + i * 0.33) % 1;
      ping.position.set(src.x, 0.08, src.z);
      ping.scale.setScalar(0.8 + cycle * 1.6);
      (ping.material as THREE.MeshBasicMaterial).opacity = scene.sources * (1 - cycle) * 0.85;
      ping.visible = scene.sources > 0.01;
    });
    // Once located (Evidence, second line) the finding F01 stays cobalt.
    this.markerBand.color.copy(this.inkColor).lerp(this.accentColor, scene.selected);
    this.markerLight.material.opacity = scene.marker * (.48 + .29 * Math.cos(t * 3.77));
    this.markerRings.forEach((ring, i) => {
      const pulse = i === 1 ? 1 + ((t * 0.6) % 1) * 0.35 : 1;
      ring.scale.setScalar(pulse);
      (ring.material as THREE.MeshBasicMaterial).opacity = scene.marker * (i === 0 ? 0.9 : 0.5 * (1 - ((t * 0.6) % 1)));
      ring.visible = scene.marker > 0.01;
    });

    this.route.update(t, scene.route);
    this.nextRoute.update(t, scene.nextRoute, 0.85);
    this.nextBuoy.group.scale.setScalar(Math.max(0.001, scene.nextRoute));

    this.updateCrane(scene.crane, scene.hook);

    // Workshop windows warm up while we build.
    const lit = Math.max(scene.workshop, 0.72 * scene.crane);
    for (const m of this.windowMaterials) m.color.copy(this.glassColor).lerp(this.warmColor, lit);
    for (const g of this.windowGlows) g.material.opacity = lit * 0.75;

    return rest;
  }

  private dampTo(a: THREE.Vector3, b: THREE.Vector3, lambda: number, dt: number) {
    a.set(THREE.MathUtils.damp(a.x, b.x, lambda, dt), THREE.MathUtils.damp(a.y, b.y, lambda, dt), THREE.MathUtils.damp(a.z, b.z, lambda, dt));
  }

  /**
   * How far (radians) the arrival view starts swung off the boat: just enough that
   * the boat's first pose lies beyond the frame's left edge (wide frames need more),
   * with room for the pointer's sway, so at the top of the page the cobalt hero is clear.
   */
  private entrySwing(height: number, focusX: number): number {
    if (height === this.swing.height && focusX === this.swing.focusX) return this.swing.angle;
    const pose = CameraRig3D.ARRIVAL;
    const cam = CameraRig3D.position(pose, this.swingXYZ);
    const look = Math.atan2(pose.target[0] - cam[0], pose.target[2] - cam[2]);
    const b = HarborLayout3D.entryAt(0, this.swingPose);
    const cos = Math.cos(b.yaw);
    const sin = Math.sin(b.yaw);
    // Bearing (left of the view's axis) of the hull's rightmost point as seen from the camera.
    let nearest = Infinity;
    for (const [x, z] of HarborDirector.HULL_OUTLINE) {
      const bearing = Math.atan2(b.x + x * cos + z * sin - cam[0], b.z - x * sin + z * cos - cam[2]) - look;
      nearest = Math.min(nearest, Math.atan2(Math.sin(bearing), Math.cos(bearing)));
    }
    const edge = Math.atan((focusX / Math.max(1, height / 2)) * Math.tan(THREE.MathUtils.degToRad(CameraRig3D.ARRIVAL_FOV / 2)));
    this.swing.height = height;
    this.swing.focusX = focusX;
    this.swing.angle = Math.max(0, edge - nearest + THREE.MathUtils.degToRad(5));
    return this.swing.angle;
  }

  /** Turn the camera's look-at goal about the camera: `right` and `up` radians. */
  private swingLook(right: number, up: number) {
    const look = tmp.subVectors(this.lookGoal, this.camGoal);
    const length = look.length();
    const azimuth = Math.atan2(look.x, look.z) - right;
    const elevation = Math.asin(THREE.MathUtils.clamp(look.y / length, -1, 1)) + up;
    this.lookGoal.set(
      this.camGoal.x + Math.sin(azimuth) * Math.cos(elevation) * length,
      this.camGoal.y + Math.sin(elevation) * length,
      this.camGoal.z + Math.cos(azimuth) * Math.cos(elevation) * length
    );
  }

  /** Prepare the overlay's distinct lighting and waterline shaders before the boat enters. */
  prepareBoat(renderer: THREE.WebGLRenderer, camera: THREE.Camera) {
    renderer.clippingPlanes = this.waterline;
    // Three initializes the clipping plane count during render. The overlay is still empty.
    renderer.render(this.overlay, camera);
    return renderer.compileAsync(this.boat, camera, this.overlay);
  }

  /** Draw Sailtru's boat alone (its shadow, foam and wake too) from the harbor camera, for the cobalt overlay. */
  renderBoat(renderer: THREE.WebGLRenderer, camera: THREE.Camera) {
    this.waterline[0].constant = -Math.min(this.boatSwell, 0.02);
    renderer.clippingPlanes = this.waterline;
    this.overlay.add(this.boat);
    try {
      renderer.render(this.overlay, camera);
    } finally {
      this.root.add(this.boat);
    }
  }

  /**
   * Lower the mainsail onto the boom (it folds down to its foot, 0.07 m above the
   * boom's pivot) and swing the boom out over the water, away from the quay.
   */
  private updateRig(down: number, out: number, time: number) {
    const raised = 1 - smooth(down);
    this.cloth.update(time, raised);
    const k = 0.05 + 0.95 * raised;
    const foot = 1.52;
    const pivot = 1.45;
    const node = this.mainsail;
    if (node) {
      node.scale.y = k;
      // Sail vertices are in boat space under a node offset of -pivot: keep the foot fixed while scaling.
      node.position.y = foot - pivot - foot * k;
    }
    const trim = -.225 + .018 * Math.sin(time * .85);
    if (this.boom) this.boom.rotation.y = trim * raised + smooth(out) * 1.15;
  }

  private updateCrane(value: number, release: number) {
    const { lift, slew, lower } = CraneMotion3D.phases(value);
    const pivot = this.slew.position;
    // Boat socket in dock space (the boat is at its berth while the crane works).
    tmp.copy(this.deliverySocket);
    this.dock.updateWorldMatrix(true, false);
    this.dock.worldToLocal(tmp);
    const restAngle = Math.atan2(-(this.crateRest.z - pivot.z), this.crateRest.x - pivot.x);
    const restR = Math.hypot(this.crateRest.x - pivot.x, this.crateRest.z - pivot.z);
    const boatAngle = Math.atan2(-(tmp.z - pivot.z), tmp.x - pivot.x);
    const boatR = Math.hypot(tmp.x - pivot.x, tmp.z - pivot.z);
    const angle = lerpAngle(restAngle, boatAngle, slew);
    const r = THREE.MathUtils.clamp(restR + (boatR - restR) * slew, .4, 6.0);
    this.slew.rotation.y = angle;
    this.trolley.position.x = r;

    const sling = 1.26;
    const groundY = this.crateRest.y + sling;
    const highY = pivot.y - 2.6;
    const deckY = tmp.y + sling;
    const landed = value >= 0.999;
    // Once the crate is aboard, the empty hook rises clear of the mast and sails.
    const up = release * release * (3 - 2 * release);
    const y = landed ? deckY + (highY - deckY) * up : lower > 0 ? highY + (deckY - highY) * lower : groundY + (highY - groundY) * lift;
    const hx = pivot.x + Math.cos(angle) * r;
    const hz = pivot.z - Math.sin(angle) * r;
    this.hook.position.set(hx, y, hz);
    this.crate.position.set(hx, y - sling, hz);

    this.crate.visible = !landed;
    this.boatCrate.visible = landed;

    // The cable starts at the actual trolley, including its authored height.
    this.trolley.updateWorldMatrix(true,false);
    this.trolley.getWorldPosition(tmp2);
    this.dock.worldToLocal(tmp2);
    const top = tmp2.y;
    const bottom = y + 0.3;
    this.cable.position.set(tmp2.x, (top + bottom) / 2, tmp2.z);
    this.cable.scale.y = Math.max(0.01, top - bottom);

    const active = value > 0.001 && value < 0.999;
    this.hookMaterial.color.set(active ? HarborTheme.ACCENT : HarborTheme.INK);
  }

  /** World position of a named overlay anchor. */
  anchorWorld(anchor: HarborAnchor, out: THREE.Vector3): THREE.Vector3 | null {
    switch (anchor) {
      case "tag0":
      case "tag1":
      case "tag2":
      case "source0":
      case "source1":
      case "source2": {
        const i = Number(anchor.slice(-1));
        const f = this.sources[i];
        f.group.getWorldPosition(out);
        // Labels meet the buoy's top mark; their stems differ in length so neighbours never collide.
        out.y += 2.2;
        return out;
      }
      case "marker":
        this.marker.group.getWorldPosition(out);
        out.y += 2.3;
        return out;
      case "route":
        this.route.pointAt(0.42, out);
        out.y += 0.1;
        return out;
      case "crate":
        (this.crate.visible ? this.crate : this.boatCrate).getWorldPosition(out);
        out.y += 0.7;
        return out;
      case "workshop":
        return this.workshopFocus.getWorldPosition(out);
      case "boat":
        this.boat.getWorldPosition(out);
        out.y += 6.5;
        return out;
      case "landfall":
        return out.set(HarborLayout3D.LANDFALL.x, 1.2, HarborLayout3D.LANDFALL.z);
      case "rival0":
      case "rival1": {
        const b = this.rivals[Number(anchor.slice(-1))];
        b.masthead.getWorldPosition(out);
        out.y += 0.55;
        return out;
      }
      case "client":
        return this.clientFocus.getWorldPosition(out);
      case "nextBuoy":
        this.nextBuoy.group.getWorldPosition(out);
        out.y += 2.6;
        return out;
      default:
        return null;
    }
  }

  project(anchor: HarborAnchor, camera: THREE.Camera, width: number, height: number): ScreenPoint | null {
    const p = this.anchorWorld(anchor, tmp2);
    if (!p) return null;
    p.project(camera);
    if (p.z > 1 || p.z < -1) return null;
    return { x: ((p.x + 1) / 2) * width, y: ((1 - p.y) / 2) * height };
  }
}
