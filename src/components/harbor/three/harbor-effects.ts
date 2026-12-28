import * as THREE from "three";
import { HarborTheme } from "../harbor-theme";
import type { XZ } from "../story-model";

/**
 * Hand-built (not Blender) pieces of the harbor: water, night sky, route
 * ribbons, foam rings, contact shadows and the lighthouse beam.
 */

/** Shared GLSL wave so the water, the route and the foam rise and fall together. */
const WAVE_GLSL = /* glsl */ `
float harborWave(vec2 p, float t) {
  return sin(p.x * 0.32 + t * 0.85) * 0.085
       + sin(p.y * 0.55 - t * 1.05 + p.x * 0.18) * 0.065
       + sin((p.x + p.y) * 1.25 + t * 1.6) * 0.022;
}
`;

/** CPU twin of the GLSL wave, for objects that float. */
export class HarborWave {
  static height(x: number, z: number, t: number) {
    return Math.sin(x * 0.32 + t * 0.85) * 0.085 + Math.sin(z * 0.55 - t * 1.05 + x * 0.18) * 0.065 + Math.sin((x + z) * 1.25 + t * 1.6) * 0.022;
  }
}

function fogUniforms() {
  return THREE.UniformsUtils.clone(THREE.UniformsLib.fog);
}

/** The hero mesh continues as a perspective grid on the moving surface. */
export class HarborWater {
  readonly mesh: THREE.Mesh;
  readonly uniforms: Record<string, THREE.IUniform>;

  constructor() {
    const geometry = new THREE.PlaneGeometry(220, 150, 220, 150);
    geometry.rotateX(-Math.PI / 2);
    this.uniforms = {
      ...fogUniforms(),
      uTime: { value: 0 },
      uCam: { value: new THREE.Vector3() },
      uBeacon: { value: new THREE.Vector2() },
      uHull: { value: new THREE.Vector2() },
      uPower: { value: 1 },
      uNear: { value: new THREE.Color(HarborTheme.SEA_NEAR) },
      uFar: { value: new THREE.Color(HarborTheme.SEA_FAR) },
      uCrest: { value: new THREE.Color(HarborTheme.SEA_CREST) },
      uSignal: { value: new THREE.Color(HarborTheme.SIGNAL) }
    };
    const material = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      fog: true,
      vertexShader: /* glsl */ `
        #include <fog_pars_vertex>
        uniform float uTime;
        varying vec3 vWorld;
        varying float vH;
        ${WAVE_GLSL}
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          float h = harborWave(wp.xz, uTime);
          wp.y += h;
          vH = h;
          vWorld = wp.xyz;
          vec4 mvPosition = viewMatrix * wp;
          gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }
      `,
      fragmentShader: /* glsl */ `
        #include <common>
        #include <fog_pars_fragment>
        uniform float uTime;
        uniform vec3 uCam;
        uniform vec2 uHull, uBeacon;
        uniform float uPower;
        uniform vec3 uNear;
        uniform vec3 uFar;
        uniform vec3 uCrest;
        uniform vec3 uSignal;
        varying vec3 vWorld;
        varying float vH;
        void main() {
          vec2 p = vWorld.xz;
          vec2 ray = p - uCam.xz;
          float dist = max(length(ray), 0.01);
          vec2 direction = ray / dist;
          float crest = smoothstep(-0.14, 0.18, vH);
          vec3 col = mix(uNear, uFar, smoothstep(12., 74., dist));
          col = mix(col, uCrest, crest * crest * .15);

          // Anchored survey lines follow the swell, thinning to lights at the horizon.
          vec2 grid = p * .76;
          grid.y += sin(grid.x * .48 + uTime * .63) * .13;
          vec2 pixels = max(fwidth(grid), vec2(.0001));
          vec2 d = abs(fract(grid + .5) - .5) / pixels;
          float mesh = 1. - smoothstep(0., .83, min(d.x, d.y));
          float node = 1. - smoothstep(.05, 1.42, length(d));
          float fade = 1. - smoothstep(.055, .38, max(pixels.x, pixels.y));
          float pulse = pow(.5 + .5 * cos(length(p-uBeacon)*1.3 - uTime*1.45), 12.);
          col += vec3(.05,.29,1.) * (.122*mesh + .88*node) * fade * (.12 + crest*crest + .65*pulse);

          // Break up the beacon's reflection with intersecting trains of ripples.
          // This is evaluated in world space so the shimmer stays under the lamp
          // through camera sweeps, without an extra reflection render.
          vec2 lamp = uBeacon - uCam.xz;
          float range = max(.01, length(lamp));
          vec2 axis = lamp / range;
          float across = dot(direction, vec2(-axis.y, axis.x));
          // Long crests with a second, shorter chop. Domain warping stops
          // the highlights from repeating like a checkerboard.
          float wind = 1.3*sin(p.x*.87 - p.y*.61 + uTime*.86)
                     + .78*sin(p.x*2.5 + p.y*1.43 - uTime*.68);
          float phase = 14.8*p.y - 8.3*p.x + wind*2.6 - uTime*2.1;
          float ripples = .46*sin(phase) + .32*sin(phase*1.72 + p.x*4.4 + uTime)
                        + .22*sin(p.y*21.2 + wind*4. + uTime*1.4);
          float detail = 1. - smoothstep(1.6, 6., fwidth(phase));
          float glints = smoothstep(.31,.95,ripples + .17*crest);
          float trail = across + .022*ripples + vH*.09;
          // Distant ripples are narrower than one pixel. Fade to the average
          // intensity there to avoid temporal aliasing as the camera moves.
          float reflection = (.05 + mix(.075, glints, detail)*2.35) / (1. + 3400.*trail*trail);
          reflection *= smoothstep(0.,range*.65,dist) * (1.-smoothstep(range-3.,range+4.,dist));
          col += vec3(.17,.85,1.) * reflection * uPower * step(0.,dot(direction,axis));
          col += vec3(.05,.28,.72) * glints * crest * .048 * fade * detail;
          vec2 hull = p - uHull;
          col += vec3(.015,.21,.66) * exp(-.12*dot(hull,hull)) * (.12 + glints*.63);

          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          #include <fog_fragment>
        }
      `
    });
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.name = "Water";
    this.mesh.frustumCulled = false;
  }

  update(time: number, camera: THREE.Camera, beacon: THREE.Vector3, boat: XZ, power: number) {
    this.uniforms.uBeacon.value.set(beacon.x, beacon.z);
    this.uniforms.uHull.value.set(boat.x, boat.z);
    this.uniforms.uPower.value = power;
    this.uniforms.uTime.value = time;
    this.uniforms.uCam.value.copy(camera.position);
    // Follow the camera in whole grid steps so the swell never slides.
    const step = 1;
    this.mesh.position.set(Math.round(camera.position.x / step) * step, 0, Math.round((camera.position.z - 40) / step) * step);
  }
}

/** Fixed celestial sphere with two scales of starlight and a narrow band of sea mist. */
export class HarborSky {
  readonly mesh: THREE.Mesh;

  constructor() {
    const geometry = new THREE.SphereGeometry(500, 32, 16);
    const material = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uTop: { value: new THREE.Color(HarborTheme.SKY_TOP) },
        uMid: { value: new THREE.Color(HarborTheme.SKY_MID) },
        uHorizon: { value: new THREE.Color(HarborTheme.SKY_HORIZON) },
        uTime: { value: 0 }
      },
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = normalize((modelMatrix * vec4(position, 1.0)).xyz - cameraPosition);
          vec4 p = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
          gl_Position = p.xyww;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uTop;
        uniform vec3 uMid;
        uniform vec3 uHorizon;
        uniform float uTime;
        varying vec3 vDir;
        float stars(vec2 uv, float threshold) {
          vec2 cell = floor(uv);
          vec3 h = fract(vec3(cell.xyx) * vec3(.1031, .1030, .0973));
          h += dot(h, h.yzx + 33.33);
          vec3 seed = fract((h.xxy + h.yzz) * h.zyx);
          vec2 px = (fract(uv) - (.15 + .7*seed.xy)) / max(vec2(.001), fwidth(uv));
          float sparkle = .8 + .2 * sin(seed.y * 50. + uTime * .85);
          return smoothstep(threshold, 1., seed.z) * sparkle * exp(-dot(px,px)*1.65);
        }
        void main() {
          vec3 d = normalize(vDir);
          float e = max(0., d.y);
          vec2 uv = d.xz / (1. + e);
          vec3 col = mix(uHorizon, uMid, smoothstep(.0, .105, e));
          col = mix(col, uTop, smoothstep(.07, .23, e));
          float band = e - .055 + .023*sin(uv.x*15.) + .022*sin(uv.y*23.);
          col += vec3(.001,.007,.023) * exp(-band*band*220.);
          float light = stars(uv*69., .86) * .28 + stars(uv*171., .91) * .09;
          col += vec3(.63,.81,1.) * light * smoothstep(.013,.088,e);
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `
    });
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.name = "Sky";
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -10;
  }

  update(camera: THREE.Camera, time: number) {
    (this.mesh.material as THREE.ShaderMaterial).uniforms.uTime.value = time;
    this.mesh.position.copy(camera.position);
  }
}

/** A dashed mint route ribbon lying on the water, drawn progressively. */
export class RouteRibbon {
  readonly mesh: THREE.Mesh;
  readonly uniforms: Record<string, THREE.IUniform>;
  readonly points: THREE.Vector3[];
  private readonly curve: THREE.CatmullRomCurve3;

  constructor(path: XZ[], options: { width?: number; dash?: number; opacity?: number } = {}) {
    const width = options.width ?? 0.42;
    this.curve = new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(p.x, 0, p.z)), false, "catmullrom", 0.5);
    const segments = 160;
    this.points = this.curve.getSpacedPoints(segments);
    const length = this.curve.getLength();
    const positions: number[] = [];
    const uvs: number[] = [];
    const index: number[] = [];
    for (let i = 0; i <= segments; i += 1) {
      const p = this.points[i];
      const tangent = this.curve.getTangentAt(i / segments);
      const side = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize().multiplyScalar(width / 2);
      positions.push(p.x - side.x, 0, p.z - side.z, p.x + side.x, 0, p.z + side.z);
      uvs.push((i / segments) * length, 0, (i / segments) * length, 1);
      if (i < segments) {
        const a = i * 2;
        index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(index);
    this.uniforms = {
      ...fogUniforms(),
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uLength: { value: length },
      uDash: { value: options.dash ?? 0.9 },
      uOpacity: { value: options.opacity ?? 1 },
      uColor: { value: new THREE.Color(HarborTheme.SIGNAL) }
    };
    const material = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      transparent: true,
      depthWrite: false,
      fog: true,
      vertexShader: /* glsl */ `
        #include <fog_pars_vertex>
        uniform float uTime;
        varying vec2 vUv;
        ${WAVE_GLSL}
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          wp.y += harborWave(wp.xz, uTime) + 0.06;
          vec4 mvPosition = viewMatrix * wp;
          gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }
      `,
      fragmentShader: /* glsl */ `
        #include <common>
        #include <fog_pars_fragment>
        uniform float uProgress;
        uniform float uLength;
        uniform float uDash;
        uniform float uOpacity;
        uniform vec3 uColor;
        varying vec2 vUv;
        void main() {
          float along = vUv.x;
          if (along > uProgress * uLength) discard;
          float across = abs(vUv.y - 0.5) * 2.0;
          // A faint wash the full width, with round dashes down the middle.
          float cell = fract(along / uDash);
          vec2 q = vec2((cell - 0.5) * uDash, (vUv.y - 0.5) * 0.42);
          float dot = 1.0 - smoothstep(0.075, 0.1, length(q));
          float wash = (1.0 - smoothstep(0.6, 1.0, across)) * 0.2;
          float a = max(dot, wash) * uOpacity;
          gl_FragColor = vec4(uColor, a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          #include <fog_fragment>
        }
      `
    });
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.name = "Route";
    this.mesh.renderOrder = 2;
    this.mesh.frustumCulled = false;
  }

  /** World point at a fraction of the route. */
  pointAt(t: number, out = new THREE.Vector3()) {
    return out.copy(this.curve.getPointAt(Math.min(1, Math.max(0, t))));
  }

  update(time: number, progress: number, opacity = 1) {
    this.uniforms.uTime.value = time;
    this.uniforms.uProgress.value = progress;
    this.uniforms.uOpacity.value = opacity;
    this.mesh.visible = progress > 0.001 && opacity > 0.001;
  }
}

/** Radial textures drawn once on a 2D canvas (foam ring, soft shadow, glow), and a boat's wake. */
class RadialTextures {
  private static cache = new Map<string, THREE.CanvasTexture>();

  static get(kind: "shadow" | "foam" | "glow" | "wake"): THREE.CanvasTexture {
    const hit = RadialTextures.cache.get(kind);
    if (hit) return hit;
    if (kind === "wake") return RadialTextures.store(kind, RadialTextures.wake());
    const size = 128;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    if (kind === "shadow") {
      g.addColorStop(0, "rgba(34,37,43,0.55)");
      g.addColorStop(0.55, "rgba(34,37,43,0.22)");
      g.addColorStop(1, "rgba(34,37,43,0)");
    } else if (kind === "foam") {
      g.addColorStop(0, "rgba(183,251,255,0)");
      g.addColorStop(0.62, "rgba(183,251,255,0)");
      g.addColorStop(0.74, "rgba(183,251,255,0.95)");
      g.addColorStop(0.84, "rgba(183,251,255,0.35)");
      g.addColorStop(1, "rgba(183,251,255,0)");
    } else {
      g.addColorStop(0, "rgba(179,255,243,0.9)");
      g.addColorStop(0.4, "rgba(118,247,255,0.35)");
      g.addColorStop(1, "rgba(118,247,255,0)");
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    return RadialTextures.store(kind, canvas);
  }

  /**
   * A stern wake, seen from above: two foam arms spreading from the stern (the right
   * edge, the texture's +u) and a churned trail between them, fading astern.
   */
  private static wake(): HTMLCanvasElement {
    const w = 256;
    const h = 128;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;
    ctx.filter = "blur(1.5px)";
    for (let x = w; x >= 0; x -= 2) {
      const t = (w - x) / w;
      const fade = Math.pow(1 - t, 2);
      // The churned trail right astern.
      ctx.fillStyle = `rgba(183,251,255,${(0.55 * fade * fade).toFixed(3)})`;
      const trail = 6 + t * 14;
      ctx.fillRect(x, h / 2 - trail, 2, trail * 2);
      // The two arms, broken by the swell.
      const swell = 0.75 + 0.25 * Math.sin(t * 38);
      ctx.fillStyle = `rgba(183,251,255,${(0.85 * fade * swell).toFixed(3)})`;
      const spread = 8 + t * 50 + Math.sin(t * 23) * 2;
      const arm = 3 + t * 6;
      ctx.fillRect(x, h / 2 - spread - arm / 2, 2, arm);
      ctx.fillRect(x, h / 2 + spread - arm / 2, 2, arm);
    }
    return canvas;
  }

  private static store(kind: string, canvas: HTMLCanvasElement): THREE.CanvasTexture {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    RadialTextures.cache.set(kind, tex);
    return tex;
  }
}

/** Bow spray peeling down both sides of the hull. The spray falls back into streaks of foam
 * that follow the same swell as the sea. Both trails share one draw call. */
export class RacingWake {
  private readonly count = 288;
  private readonly vertices = new THREE.BufferAttribute(new Float32Array(this.count * 9), 3);
  readonly mesh = new THREE.Mesh(
    new THREE.BufferGeometry(),
    new THREE.MeshBasicMaterial({
      color: "#befaff", transparent: true, depthWrite: false, side: THREE.DoubleSide
    })
  );

  constructor() {
    this.vertices.setUsage(THREE.DynamicDrawUsage);
    this.mesh.geometry.setAttribute("position", this.vertices);
    this.mesh.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(-4, 0, 0), 6);
    this.mesh.material.forceSinglePass = true;
    this.mesh.renderOrder = 2;
  }

  update(t: number, speed: number, boat: XZ & { yaw: number }, length: number, height: number) {
    this.mesh.visible = speed > 0;
    if (!this.mesh.visible) return;
    this.mesh.material.opacity = .74 * speed;
    const c = Math.cos(boat.yaw), s = Math.sin(boat.yaw);
    for (let i = 0; i < this.count; i++) {
      const side = i % 2 ? 1 : -1;
      const spray = i < this.count / 2;
      const phase = (i * .618034 + t * (spray ? 1.8 : .54)) % 1;
      const spread = (i * .414214) % 1;
      const x = 1.5 - phase * (spray ? 2.8 : 8);
      const z = side * (.48 + Math.min(phase * (spray ? 1.3 : 3), .51) + spread * (.1 + phase * (spray ? .45 : 1.3)));
      const surface = HarborWave.height(boat.x + x * length * c + z * height * s, boat.z - x * length * s + z * height * c, t) / height;
      const arc = spray ? .49 * spread * spread * speed : 0;
      const y = surface + .045 + 4 * arc * phase * (1 - phase);
      const width = (.04 + .065 * spread) * (1 - phase);
      const streak = spray ? .19 : .7;
      const j = i * 3;
      this.vertices.setXYZ(j, x, y, z - width);
      this.vertices.setXYZ(j + 1, x, y + width, z + width);
      this.vertices.setXYZ(j + 2, x - streak, y + arc * .22 * (1 - 2 * phase), z);
    }
    this.vertices.needsUpdate = true;
  }
}

/** Flat decals that sit on the water: contact shadows and foam rings. */
export class WaterDecal {
  static shadow(width: number, depth: number, opacity = 0.5): THREE.Mesh {
    return WaterDecal.make("shadow", width, depth, opacity, 0.03);
  }

  static foam(width: number, depth: number, opacity = 0.9): THREE.Mesh {
    return WaterDecal.make("foam", width, depth, opacity, 0.05);
  }

  /** A boat's stern wake, `length` long astern of x = 0 (its stern end). */
  static wake(length: number, width: number, opacity = 0.9): THREE.Mesh {
    const mesh = WaterDecal.make("wake", length, width, opacity, 0.05);
    mesh.geometry.translate(-length / 2, 0, 0);
    return mesh;
  }

  private static make(kind: "shadow" | "foam" | "wake", width: number, depth: number, opacity: number, lift: number) {
    const geometry = new THREE.PlaneGeometry(width, depth);
    geometry.rotateX(-Math.PI / 2);
    const material = new THREE.MeshBasicMaterial({
      map: RadialTextures.get(kind),
      transparent: true,
      opacity,
      depthWrite: false,
      fog: true
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.y = lift;
    mesh.renderOrder = 1;
    mesh.name = `decal-${kind}`;
    return mesh;
  }

  /** A billboard glow (lamps, lit windows). */
  static glow(size: number, opacity = 0.8): THREE.Sprite {
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: RadialTextures.get("glow"), blending: THREE.AdditiveBlending, transparent: true, opacity, depthWrite: false, fog: false })
    );
    sprite.scale.set(size, size, 1);
    return sprite;
  }
}

/** Two soft, rotating light beams for the lighthouse lantern. */
export class LighthouseBeam {
  readonly group = new THREE.Group();

  constructor(length = 16, radius = 1.6) {
    const geometry = new THREE.ConeGeometry(radius, length, 64, 1, true);
    // Apex at the lamp, opening outward along +x.
    geometry.translate(0, -length / 2, 0);
    geometry.rotateZ(Math.PI / 2);
    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.FrontSide,
      blending: THREE.AdditiveBlending,
      uniforms: { uColor: { value: new THREE.Color(HarborTheme.LAMP) }, uLength: { value: length } },
      vertexShader: /* glsl */ `
        varying float vAlong;
        varying float vEdge;
        void main() {
          vAlong = position.x;
          // The edge softens relative to the projected cone even when the
          // camera is nearly aligned with the beam illuminating the buoy.
          vec3 axis = normalize(modelViewMatrix[0].xyz);
          vec3 toCamera = -modelViewMatrix[3].xyz;
          vec3 side = toCamera - axis * dot(toCamera,axis);
          vec3 radial = normalize(normalMatrix * vec3(0.,normal.yz));
          vEdge = dot(radial, side) / max(.001,length(side));
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        uniform float uLength;
        varying float vAlong;
        varying float vEdge;
        void main() {
          float t = clamp(vAlong / uLength, 0.0, 1.0);
          float a = pow(max(0., 1. - t), 1.55) * smoothstep(.06,.96,vEdge) * .51;
          gl_FragColor = vec4(uColor, a);
          #include <colorspace_fragment>
        }
      `
    });
    for (const turn of [0, Math.PI]) {
      const beam = new THREE.Mesh(geometry, material);
      beam.rotation.y = turn;
      beam.renderOrder = 3;
      this.group.add(beam);
    }
    this.group.name = "LighthouseBeam";
  }
}
