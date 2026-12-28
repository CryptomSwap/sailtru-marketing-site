// A damped height field on a uniform grid. Fixed time steps keep wave speed
// independent of display refresh rate. The existing hero canvas draws the mesh.
const STEP_MS = 10;
const RESOLUTION = 112;

export class WaterRipples {
  private readonly cols: number;
  private readonly rows: number;
  private current: Float32Array;
  private previous: Float32Array;
  private readonly damping: Float32Array;
  private remainder = 0;
  private life = 0;

  constructor(width: number, height: number) {
    const cell = Math.max(width, height) / RESOLUTION;
    this.cols = Math.max(12, Math.round(width / cell));
    this.rows = Math.max(12, Math.round(height / cell));
    const size = this.cols * this.rows;
    this.current = new Float32Array(size);
    this.previous = new Float32Array(size);
    this.damping = new Float32Array(size);
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        const edge = Math.min(x, y, this.cols - 1 - x, this.rows - 1 - y);
        this.damping[y * this.cols + x] = 0.966 - 0.32 * Math.exp(-edge / 2);
      }
    }
  }

  reset() {
    this.current.fill(0);
    this.previous.fill(0);
    this.remainder = this.life = 0;
  }

  disturb(x: number, y: number, force: number) {
    const cx = x * (this.cols - 1), cy = y * (this.rows - 1);
    this.life = 2200;
    for (let j = Math.max(1, Math.ceil(cy - 7)); j <= Math.min(this.rows - 2, cy + 7); j++) {
      for (let i = Math.max(1, Math.ceil(cx - 7)); i <= Math.min(this.cols - 2, cx + 7); i++) {
        const r2 = ((i - cx) ** 2 + (j - cy) ** 2) / 9;
        // A dip surrounded by a small raised rim, with no net change in volume.
        this.previous[j * this.cols + i] += force * (1 - r2) * Math.exp(-r2);
      }
    }
  }

  advance(dt: number) {
    if (!this.life) return;
    this.life -= dt;
    if (this.life <= 0) {
      this.reset();
      return;
    }
    this.remainder += dt;
    const w = this.cols;
    while (this.remainder >= STEP_MS) {
      const h = this.current, next = this.previous;
      for (let j = 1; j < this.rows - 1; j++) {
        for (let i = j * w + 1; i < (j + 1) * w - 1; i++) {
          const slope = h[i - 1] + h[i + 1] + h[i - w] + h[i + w] - 4 * h[i];
          next[i] = h[i] + (h[i] - next[i]) * this.damping[i] + 0.2 * slope;
        }
      }
      this.previous = h;
      this.current = next;
      this.remainder -= STEP_MS;
    }
  }

  sample(x: number, y: number) {
    if (!this.life || x <= 0 || x >= 1 || y <= 0 || y >= 1) return 0;
    const u = x * (this.cols - 1), v = y * (this.rows - 1);
    const i = Math.floor(u), j = Math.floor(v);
    const k = j * this.cols + i, below = k + this.cols;
    const h = this.current, fx = u - i, fy = v - j;
    const top = h[k] * (1 - fx) + h[k + 1] * fx;
    const bottom = h[below] * (1 - fx) + h[below + 1] * fx;
    return Math.tanh((top * (1 - fy) + bottom * fy) * 0.68);
  }
}
