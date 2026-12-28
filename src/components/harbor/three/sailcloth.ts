import * as THREE from "three";

/** One wind field for the harbor. Both renders of the opening boat share it. */
export class Sailcloth {
  private readonly time = { value: 0 };
  private readonly wind = { value: .62 };
  readonly primary = this.material(true);
  readonly distant = this.material(false);

  private readonly white = this.primary.color.clone();
  private readonly light = this.primary.emissive.clone();
  private readonly glint = this.primary.specular.clone();

  update(seconds: number, refit: number) {
    this.time.value = seconds;
    this.wind.value = .62 + .38 * refit;
    this.primary.color.lerpColors(this.distant.color, this.white, refit);
    this.primary.emissive.lerpColors(this.distant.emissive, this.light, refit);
    this.primary.specular.lerpColors(this.distant.specular, this.glint, refit);
    this.primary.shininess = 12 + 4 * refit;
  }

  private material(primary: boolean) {
    const cloth = new THREE.MeshPhongMaterial(primary
      ? { color: "#fffdf8", emissive: "#8ba5bc", specular: "#d4efff", shininess: 16 }
      : { color: "#93add3", emissive: "#213253", specular: "#415681", shininess: 12 }
    );
    cloth.customProgramCacheKey = () => "harbor-sailcloth";
    cloth.onBeforeCompile = (shader) => {
      shader.uniforms.uWindTime = this.time;
      shader.uniforms.uWindStrength = primary ? this.wind : { value: .62 };
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", `#include <common>
          uniform float uWindTime, uWindStrength;
          varying vec2 vCloth;`)
        .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>
          // Blender UVs run from mast to leech and foot to head. glTF flips V.
          vCloth = vec2(uv.x, 1.0 - uv.y);
          float mainSail = 1.0 - step(0.04, position.x);
          float side = mix(1.0, -1.0, mainSail);
          float height = vCloth.y;
          float freeEdge = vCloth.x;
          float pin = smoothstep(0.0, 0.18, height) * (1.0 - smoothstep(0.65, 1.0, height));
          float weight = pin * freeEdge;
          float t = uWindTime + mainSail * 0.72;
          float gust = 0.83 + 0.17 * sin(t * 0.77);
          vec2 phase = vec2(1.68, 3.05) * t
                     - vec2(2.55, 5.8) * (position.x - 0.04) * side
                     - vec2(1.62, 3.55) * position.y;
          vec2 amplitude = weight * gust * uWindStrength * vec2(0.148, 0.044 * freeEdge);
          float drift = dot(amplitude, sin(phase));
          vec3 wind = vec3(0.46 * side, 0.12, side);
          // Tilt the cloth normals with the travelling crests so the highlight moves too.
          vec2 slope = amplitude * cos(phase);
          vec2 gradient = -vec2(side * dot(slope, vec2(2.55, 5.8)), dot(slope, vec2(1.62, 3.55)));
          objectNormal.xy -= gradient * dot(wind, objectNormal) / (1.0 + dot(gradient, wind.xy));`)
        .replace("#include <begin_vertex>", `#include <begin_vertex>
          transformed += wind * drift;`);
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec2 vCloth;")
        .replace("#include <opaque_fragment>", `
          // A few curved panel seams and a stitched hem, softened at phone sizes.
          float row = vCloth.y + 0.025 * vCloth.x * (1.0 - vCloth.y);
          float edge = abs(fract(row * 5.0 + 0.5) - 0.5) / 5.0;
          float pixel = max(fwidth(row), 0.001);
          float seam = (1.0 - smoothstep(0.0, pixel, edge)) * min(1.0, 0.003 / pixel);
          float hem = 1.0 - smoothstep(0.014 - pixel, 0.014 + pixel, vCloth.y);
          outgoingLight *= 1.0 - 0.26 * seam - 0.15 * hem;
          #include <opaque_fragment>`);
    };
    return cloth;
  }
}
