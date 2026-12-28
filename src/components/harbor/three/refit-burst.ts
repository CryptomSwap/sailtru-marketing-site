import * as THREE from "three";
import { clamp } from "../story-model";
import { HarborTheme } from "../harbor-theme";
import { WaterDecal } from "./harbor-effects";
import { ToonKit } from "./toon";

function ramp(t: number, start: number, end: number) {
  const p = clamp((t - start) / (end - start));
  return p * p * (3 - 2 * p);
}

function swing(t: number, hit: number) {
  return ramp(t, hit - .13, hit) * (1 - ramp(t, hit, hit + .13));
}

/** A flash at the point of contact and a fan of tapering metal sparks. */
class Strike {
  readonly group = new THREE.Group();
  private readonly light = WaterDecal.glow(2.1);
  private readonly sparks: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;

  constructor() {
    const points = [];
    for (let i = 0; i < 12; i++) {
      const angle = i * 2.4;
      const dx = Math.cos(angle), dy = Math.sin(angle);
      const reach = .54 + (i * .37) % .8;
      const w = .022 + (i % 3) * .009;
      points.push(.22 * dx, .22 * dy, 0, reach * dx - w * dy, reach * dy + w * dx, 0, reach * dx + w * dy, reach * dy - w * dx, 0);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
    this.sparks = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
      color: HarborTheme.WINDOW_LIT, side: THREE.DoubleSide, transparent: true, depthWrite: false
    }));
    this.group.add(this.light, this.sparks);
  }

  update(age: number, x: number, y: number) {
    const p = age / .21;
    this.group.visible = p >= 0 && p < 1;
    if (!this.group.visible) return;
    this.group.position.set(x, y, 2.05);
    this.sparks.scale.setScalar(.25 + .9 * Math.sqrt(p));
    this.sparks.position.y = .28 * p - .43 * p * p;
    this.sparks.material.opacity = 1 - p * p;
    this.light.material.opacity = .7 * (1 - p) ** 2;
  }
}

/** Dock assets move in boat-local metres, independent of the growing rig.
 * The same normalized refit progress drives the tools, steam and hull. */
export class RefitBurst {
  readonly group: THREE.Object3D;
  private readonly hammer: THREE.Object3D;
  private readonly spanner: THREE.Object3D;
  private readonly mist: THREE.Object3D[] = [];
  private readonly aft = new Strike();
  private readonly fore = new Strike();
  private readonly gleam = WaterDecal.glow(1.35);

  constructor(dock: THREE.Object3D) {
    const group = dock.getObjectByName("RefitFX")!;
    this.group = group;
    group.removeFromParent();
    group.visible = false;
    this.hammer = group.getObjectByName("YardHammer")!;
    this.spanner = group.getObjectByName("YardSpanner")!;
    const silver = new THREE.MeshPhongMaterial({
      color: HarborTheme.MATERIALS.pal_white, specular: HarborTheme.LAMP,
      emissive: "#628bb8", shininess: 24
    });
    const grip = new THREE.MeshToonMaterial({
      color: HarborTheme.WINDOW_LIT, emissive: HarborTheme.MATERIALS.pal_teak,
      gradientMap: ToonKit.gradientMap()
    });
    for (const tool of [this.hammer, this.spanner]) {
      ToonKit.prepare(tool, {
        pick: name => name === "pal_alloy" ? silver : name === "pal_teak" ? grip : undefined
      });
    }
    const mist = group.getObjectByName("YardMist")!;
    const vapor = new THREE.MeshToonMaterial({
      color: HarborTheme.MATERIALS.pal_white, emissive: HarborTheme.SKY_HORIZON,
      gradientMap: ToonKit.gradientMap()
    });
    ToonKit.prepare(mist, { pick: () => vapor });
    this.mist.push(mist);
    for (let i = 1; i < 8; i++) {
      const puff = mist.clone();
      group.add(puff);
      this.mist.push(puff);
    }
    group.add(this.aft.group, this.fore.group, this.gleam);
  }

  update(t: number, x: number, z: number) {
    this.group.visible = t > 0 && t < 1;
    if (!this.group.visible) return;
    this.group.position.set(x, 0, z);

    // Two hammer blows on the stern, with the spanner turning at the bow.
    const hit = swing(t, .23) + swing(t, .51);
    const turn = swing(t, .37);
    const reach = ramp(t, 0, .14) * (1 - ramp(t, .54, .70));
    this.hammer.scale.setScalar(1.48 * reach);
    this.hammer.position.set(-1.76 - t - reach * (.68 + 1.04 * hit), 1.08 + reach * (.48 - .22 * hit), 1.36);
    this.hammer.rotation.set(.13, -.2, .05 - 1.25 * hit);
    // Pivot on the ring, leaving the open jaw silhouetted against the workshop.
    const size = 1.4 * ramp(t, .10, .24) * (1 - ramp(t, .44, .63));
    const angle = .06 + .94 * turn;
    this.spanner.scale.setScalar(size);
    this.spanner.position.set(1.8 + 1.3 * t + 1.365 * size * Math.sin(angle),
      1.31 + .34 * t + 1.365 * size * Math.cos(angle), 1.14);
    this.spanner.rotation.set(0, .12, Math.PI - angle);
    const secondBlow = t >= .48;
    this.aft.update(t - (secondBlow ? .49 : .21), secondBlow ? -2.34 : -2.04, 1.37);
    this.fore.update(t - .35, 2.29, 1.55);

    // Small plumes roll out along the rail. The deck remains visible
    // between blows and the sail silhouette is clear throughout.
    for (let i = 0; i < this.mist.length; i++) {
      const puff = this.mist[i];
      const side = i % 2 ? 1 : -1;
      const layer = Math.floor(i / 2);
      const p = clamp((t - .04 - layer * .08 - (i % 2) * .06) / .47);
      puff.visible = p > 0 && p < 1;
      if (!puff.visible) continue;
      const radius = Math.sin(Math.PI * p) * (.86 - layer * .085);
      puff.scale.set(radius, radius * 1.12, radius);
      puff.position.set(
        side * (1.04 + layer * .15 + 2.1 * p),
        .49 + .12 * (i % 3) + p * 1.14,
        1.03 + layer * .17
      );
      puff.rotation.set(p * .54, side * .36 * layer, side * (.42 - .79 * p));
    }

    // A single reflection runs along the new gunwale as the mist clears.
    const shine = clamp((t - .62) / .33);
    this.gleam.position.set(-2.74 + 5.4 * shine, 1.11 + .36 * shine ** 3, .99);
    this.gleam.material.opacity = .92 * Math.sin(Math.PI * shine);
  }
}
