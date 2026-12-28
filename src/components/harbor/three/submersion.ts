import * as THREE from "three";

/** A lens-space waterline on the harbor renderer. No framebuffer copy,
 * texture fetches, or second canvas. The director supplies the lens depth. */
export class Submersion {
  private readonly uniforms = {
    depth: { value: 0 },
    clock: { value: 0 },
    aspect: { value: 1 }
  };
  readonly mesh: THREE.Mesh;

  constructor() {
    const material = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
      vertexShader: /* glsl */ `
        varying vec2 screen;
        void main() {
          screen = uv;
          gl_Position = vec4(position.xy, 0., 1.);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float depth, clock, aspect;
        varying vec2 screen;
        float hash(vec2 p) {
          vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973));
          q += dot(q, q.yzx + 33.33);
          return fract((q.x + q.y) * q.z);
        }

        // Two planes of suspended particles pass the lens at different speeds.
        float drift(vec2 p, float scale, float rise) {
          p.y -= rise * (depth + .021 * clock);
          p.x += .016 * sin(p.y*5. + clock*.35);
          vec2 tile = floor(p*scale);
          float seed = hash(tile);
          vec2 center = .16 + .68 * vec2(seed, hash(tile + 24.));
          vec2 d = fract(p*scale) - center;
          float r = length(d);
          float size = .009 + .036*seed*seed;
          float speck = 1. - smoothstep(.0, size, r);
          float rim = 1. - smoothstep(.0, .013, abs(r-size));
          return mix(speck, rim * (.55 + d.y*6.), step(.92,seed)) * seed;
        }
        void main() {
          float t = clock;
          vec2 p = screen * vec2(aspect,1.);
          float edge = -0.11 + 1.25*smoothstep(.255,.585,depth) + .62*smoothstep(.58,1.,depth);
          float chop = .036*sin(p.x*6.2+t*.84) + .016*sin(p.x*13.2-t*1.32)
                     + .004*sin(p.x*39.+t*1.52) + .002*sin(p.x*81.-t);
          float y = edge + chop - p.y;
          if (y < -.04) discard;
          float cover = smoothstep(-.022,.008,y);
          float below = max(0.,y);
          float x = p.x - aspect*.76;
          float ray = x / (.55 + below) + .015*sin(t*.3+x*6.);
          float scatter = exp(-2.9*below - 1.85*ray*ray);
          float shafts = .48 + .22*sin(15.*ray+t*.24) + .16*sin(31.*ray-t*.29)
                             + .09*sin(67.*ray+t*.1) + .05*sin(133.*ray);
          float surface = sin(124.*sqrt(below+.005) + sin(p.x*19.+t)+chop*49. - t*1.1);
          surface *= .54 + .46*sin(92.*p.x+5.*sin(41.*p.x-t)+87.*below+t*.72);
          float shine = exp(-16.*below) * (.32+.52*surface+.12*sin(448.*y+17.*p.x+t));
          // Display-space colours match the blue-black backdrop of the next section.
          vec3 col = vec3(.011,.036,.097) + vec3(.009,.045,.090)*p.y;
          col += vec3(.012,.17,.34)*exp(-2.6*below);
          col += vec3(.10,.56,.68)*scatter*(.26+shafts);
          col += vec3(.23,.56,.61)*shine*(.23+.77*scatter);
          col += vec3(.54,.91,.92)*exp(-abs(y)*240.)*(.47+.36*surface);
          col += vec3(.55,.89,1.)*(.46*drift(p,12.,1.3)+.33*drift(p,26.,.8));
          gl_FragColor = vec4(col, cover);
        }
      `
    });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    this.mesh.name = "Waterline";
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 10000;
  }

  update(depth: number, time: number, aspect: number) {
    this.mesh.visible = depth > .25;
    this.uniforms.depth.value = depth;
    this.uniforms.clock.value = time;
    this.uniforms.aspect.value = aspect;
  }
}
