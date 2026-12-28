"use client";

import { useEffect, useRef } from "react";
import { WaterRipples } from "./water-ripples";

type Dot = {
  gx: number;
  gy: number;
  fade: number;
  side: number;
  lift: number;
};

const REST_X = 0.62;
const REST_Y = 0.4;
const TAU = Math.PI * 2;
const LINK_STYLES = ["rgba(214,232,255,", "rgba(126,231,255,"] as const;

function crestAt(x: number, y: number, flow: number) {
  return Math.sin((x * 1.65 + y * 0.4 - flow) * TAU) * 0.75 +
    Math.sin((y * 1.2 - flow * 0.55) * TAU) * 0.25;
}

/**
 * Perspective dot field for the hero. The plane tilts with the pointer,
 * and the dots under the cursor lift toward the camera.
 */
export function HeroDotField({ tide = false }: { tide?: boolean } = {}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true, desynchronized: tide });
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = { x: REST_X, y: REST_Y, inside: false };
    const smooth = { x: REST_X, y: REST_Y };
    const hero = tide ? canvas.closest<HTMLElement>(".company-hero") : null;
    let water: WaterRipples | undefined;

    let dots: Dot[] = [];
    let scratch = new Float32Array(0);
    let raf = 0;
    let running = true;
    let cols = 0;
    let rows = 0;
    let pixel = 1;
    const host = canvas.closest<HTMLElement>(".hs-cobalt-hero");
    let dissolved = host?.hasAttribute("data-dissolved") ?? false;
    let lastFrame: number | undefined;
    let elapsed = 0;
    let onScreen = true;
    let box = { left: 0, top: 0, width: 1, height: 1 };
    let boxDirty = true;

    const build = (width: number) => {
      // The wider ocean extends beyond both edges as the field tilts.
      const compact = width < 760;
      const nextCols = tide ? (compact ? 40 : 78) : (compact ? 24 : 42);
      const nextRows = tide ? (compact ? 28 : 32) : (compact ? 14 : 22);
      if (nextCols === cols && nextRows === rows) return;
      cols = nextCols;
      rows = nextRows;
      dots = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const gx = cols === 1 ? 0.5 : c / (cols - 1);
          const gy = rows === 1 ? 0.5 : r / (rows - 1);
          dots.push({
            gx,
            gy,
            fade: tide ? 0.24 + 0.76 * Math.sin(gy * Math.PI) : Math.sin(gx * Math.PI) * Math.sin(gy * Math.PI),
            side: tide ? 1 : 0.28 + gx * 0.72,
            lift: 0
          });
        }
      }
      scratch = new Float32Array(dots.length * 5);
    };

    const resize = () => {
      const cssWidth = canvas.clientWidth;
      const cssHeight = canvas.clientHeight;
      if (cssWidth < 2 || cssHeight < 2) return;
      // Bound the pixel cost of compositing the transparent ocean on HiDPI displays.
      const limit = tide ? Math.sqrt(2_100_000 / (cssWidth * cssHeight)) : 1.5;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5, Math.max(1, limit));
      const width = Math.max(1, Math.round(cssWidth * dpr));
      const height = Math.max(1, Math.round(cssHeight * dpr));
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      canvas.dataset.ready = "";
      pixel = width / cssWidth;
      if (tide) water = new WaterRipples(cssWidth, cssHeight);
      build(cssWidth);
      boxDirty = true;
      if (motionQuery.matches) draw(0);
    };

    const draw = (time: number) => {
      const width = canvas.width;
      const height = canvas.height;
      if (width < 2 || height < 2 || scratch.length === 0) return;

      const reduced = motionQuery.matches;
      // Don't jump ahead after a long frame or a hidden tab.
      const dt = lastFrame === undefined ? 0 : Math.min(40, Math.max(0, time - lastFrame));
      lastFrame = time;
      elapsed += dt;
      const pointerLive = pointer.inside && !reduced;

      const compactTide = tide && width / pixel < 960;
      const flow = reduced ? 0 : elapsed * (compactTide ? 0.00019 : 0.00036);
      ctx.clearRect(0, 0, width, height);
      water?.advance(dt);
      // Keep the 60 Hz response at every refresh rate. A 120 Hz frame
      // advances half a step, including when the display changes cadence.
      const steps = dt / (1000 / 60);
      const follow = reduced ? 1 : tide ? 1 - 0.925 ** steps : 1 - Math.exp(-dt / 180);
      smooth.x += ((pointerLive ? pointer.x : REST_X) - smooth.x) * follow;
      smooth.y += ((pointerLive ? pointer.y : REST_Y) - smooth.y) * follow;
      const idle = reduced ? 0 : Math.sin(elapsed * 0.00035) * 0.045;
      const rotY = (smooth.x - (tide ? REST_X : 0.5)) * 0.7 + idle - (tide ? 0 : 0.2);
      const rotX = (smooth.y - 0.5) * -0.42 + 0.28;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const liftEase = reduced ? 1 : tide ? 1 - 0.86 ** steps : 1 - Math.exp(-dt / 110);
      // Project the sea in a landscape strip anchored to the bottom. A taller
      // phone gets more sky, without pulling the grid or its crests vertically.
      const seaHeight = compactTide ? Math.min(height, width * 0.88) : height;
      const horizon = tide ? 1 - (compactTide ? 0.44 : 0.48) * seaHeight / height : 0.46;

      for (let i = 0; i < dots.length; i++) {
        const dot = dots[i];
        const u = (dot.gx - 0.5) * (tide ? 1.7 : 1);
        const v = dot.gy - 0.5;
        const dx = u + 0.5 - smooth.x;
        const dy = dot.gy - smooth.y;
        const influence = pointerLive ? Math.exp(-(dx * dx + dy * dy) * 12) : 0;
        dot.lift += (influence - dot.lift) * liftEase;

        // Same projection and per-point depth response as the live field.
        // Bend the sheet toward the viewer to frame the homepage as one sea.
        const push = dot.lift * 0.035;
        const crest = reduced ? 0 : crestAt(u + 0.5, dot.gy, flow);
        const x = u * (tide ? 3.25 : 2.45) + dx * push;
        // Extend the foreground past the viewport even at maximum tilt.
        const y = tide
          ? 0.35 + v * 0.82 + 9 * Math.max(0, v) ** 3
            + 0.3 * Math.cos(u * 7.2 + v * 0.7) - crest * 0.16 - dot.lift * (0.65 - 0.34 * v)
          : v * 1.34 + dy * push;
        const z = crest * 0.32 - dot.lift * (tide ? 0.45 : 0.82) - (tide ? v * 2.15 : 0);

        const x1 = x * cosY + z * sinY;
        const z1 = -x * sinY + z * cosY;
        const y1 = y * cosX - z1 * sinX;
        const z2 = y * sinX + z1 * cosX;
        const p = 1.45 / (2.55 + z2);

        const o = i * 5;
        const sx = 0.5 + x1 * p * 0.6;
        const sy = horizon + y1 * p * 0.64 * seaHeight / height;
        scratch[o] = width * sx;
        scratch[o + 1] = height * sy - seaHeight * (water?.sample(sx, sy) ?? 0) * 0.018;
        scratch[o + 2] = p;
        scratch[o + 3] = dot.lift;
        scratch[o + 4] = crest * 0.5 + 0.5;
      }
      ctx.lineCap = "butt";
      ctx.lineWidth = Math.max(1, pixel * 0.7);

      const cool = new Path2D();
      const hot = new Path2D();
      let coolAlpha = 0;
      let hotAlpha = 0;
      let coolN = 0;
      let hotN = 0;

      const link = (a: number, b: number) => {
        const ao = a * 5;
        const bo = b * 5;
        const ax = scratch[ao];
        const ay = scratch[ao + 1];
        const bx = scratch[bo];
        const by = scratch[bo + 1];
        if ((ax < 0 && bx < 0) || (ax > width && bx > width)) return;
        if ((ay < 0 && by < 0) || (ay > height && by > height)) return;
        const lift = Math.min(scratch[ao + 3], scratch[bo + 3]);
        const signal = Math.max(scratch[ao + 4], scratch[bo + 4]);
        const fade = Math.min(dots[a].fade, dots[b].fade);
        const side = tide ? 0.62 : 0.2 + Math.min(dots[a].gx, dots[b].gx) * 0.8;
        const depthFade = 0.72 + Math.min(scratch[ao + 2], scratch[bo + 2]) * 0.45;
        const alpha = (0.14 + lift * 0.55 + signal * 0.22) * fade * side * depthFade;
        if (alpha < 0.04) return;
        const lit = lift > 0.22 || signal > 0.68;
        if (lit) {
          hot.moveTo(ax, ay);
          hot.lineTo(bx, by);
          hotAlpha += Math.min(0.78, alpha);
          hotN++;
        } else {
          cool.moveTo(ax, ay);
          cool.lineTo(bx, by);
          coolAlpha += Math.min(0.34, alpha);
          coolN++;
        }
      };

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          if (c + 1 < cols) link(i, i + 1);
          if (r + 1 < rows) link(i, i + cols);
        }
      }

      if (coolN) {
        ctx.strokeStyle = `${LINK_STYLES[0]}${coolAlpha / coolN})`;
        ctx.stroke(cool);
      }
      if (hotN) {
        ctx.strokeStyle = `${LINK_STYLES[1]}${hotAlpha / hotN})`;
        ctx.stroke(hot);
      }

      const fills = new Path2D();
      const rings = new Path2D();
      let fillAlpha = 0;
      let fillN = 0;
      const ringW = Math.max(1, pixel * 0.85);

      for (let i = 0; i < dots.length; i++) {
        const o = i * 5;
        const sx = scratch[o];
        const sy = scratch[o + 1];
        if (sx < -12 || sy < -12 || sx > width + 12 || sy > height + 12) continue;
        const p = scratch[o + 2];
        const lift = scratch[o + 3];
        const signal = scratch[o + 4];
        const c = i % cols;
        const r = (i / cols) | 0;
        const major = c % 5 === 0 && r % 4 === 0;
        // Grow the rings out of the points as the crest passes, avoiding
        // a full-size ring appearing in one frame on the ocean.
        const bloom = tide ? Math.min(1, Math.max(0, (lift - 0.38) / 0.4)) : Number(lift > 0.55);
        const alpha = Math.min(
          0.96,
          (0.32 + lift * 0.7 + signal * 0.38) * (0.5 + dots[i].fade * 0.7) * dots[i].side * (0.75 + p * 0.35)
        );
        if (major || bloom > 0) {
          const ring = (2.15 + lift * 1.7) * pixel * (major ? 1 : bloom);
          rings.moveTo(sx + ring, sy);
          rings.arc(sx, sy, ring, 0, TAU);
        }
        const radius = Math.max(0.7, (0.85 + (major ? 0.45 : 0) + lift * 0.55) * pixel);
        fills.moveTo(sx + radius, sy);
        fills.arc(sx, sy, radius, 0, TAU);
        fillAlpha += alpha;
        fillN++;
      }

      if (fillN) {
        ctx.lineWidth = ringW;
        ctx.strokeStyle = "rgba(214, 232, 255, 0.28)";
        ctx.stroke(rings);
        ctx.fillStyle = `rgba(232, 242, 255, ${fillAlpha / fillN})`;
        ctx.fill(fills);
      }
    };

    const frame = (time: number) => {
      draw(time);
      if (running && !motionQuery.matches) raf = window.requestAnimationFrame(frame);
    };

    const syncBox = () => {
      const next = canvas.getBoundingClientRect();
      box = { left: next.left, top: next.top, width: next.width, height: next.height };
      boxDirty = false;
    };

    const invalidateBox = () => { boxDirty = true; };

    // A deliberate tap in the water makes one small ripple. Interacting
    // with the form or navigation leaves the surface undisturbed.
    const onPress = (event: PointerEvent) => {
      if (!running || !water || motionQuery.matches || !event.isPrimary || event.button !== 0) return;
      if (event.target instanceof Element && event.target.closest("form, a, button, input, dialog")) return;
      if (boxDirty) syncBox();
      water.disturb((event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height, 0.62);
    };

    const onPointer = (event: PointerEvent) => {
      if (!running || motionQuery.matches || event.pointerType === "touch") return;
      if (boxDirty) syncBox();
      const inside =
        event.clientX >= box.left &&
        event.clientX <= box.left + box.width &&
        event.clientY >= box.top &&
        event.clientY <= box.top + box.height;
      pointer.inside = inside;
      if (!inside) return;
      pointer.x = box.width > 0 ? (event.clientX - box.left) / box.width : REST_X;
      pointer.y = box.height > 0 ? (event.clientY - box.top) / box.height : REST_Y;
    };

    const onLeave = () => {
      pointer.inside = false;
    };

    const start = () => {
      if (raf) window.cancelAnimationFrame(raf);
      lastFrame = undefined;
      if (dissolved || !onScreen || document.hidden) {
        running = false;
        raf = 0;
        return;
      }
      running = true;
      if (motionQuery.matches) {
        water?.reset();
        onLeave();
        draw(0);
        return;
      }
      raf = window.requestAnimationFrame(frame);
    };

    const stop = () => {
      running = false;
      water?.reset();
      onLeave();
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
    };

    const onVisibility = () => {
      if (document.visibilityState === "hidden") stop();
      else start();
    };

    resize();
    start();

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    const view = new IntersectionObserver(
      (entries) => {
        onScreen = entries.some((entry) => entry.isIntersecting);
        if (onScreen) start();
        else stop();
      },
      { threshold: 0 }
    );
    view.observe(canvas);
    const dissolve = new MutationObserver(() => {
      const next = host?.hasAttribute("data-dissolved") ?? false;
      if (next === dissolved) return;
      dissolved = next;
      if (dissolved) stop();
      else start();
    });
    if (host) dissolve.observe(host, { attributes: true, attributeFilter: ["data-dissolved"] });

    hero?.addEventListener("pointerdown", onPress, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("scroll", invalidateBox, { passive: true });
    window.addEventListener("blur", onLeave);
    document.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);
    motionQuery.addEventListener("change", start);

    return () => {
      stop();
      observer.disconnect();
      view.disconnect();
      dissolve.disconnect();
      hero?.removeEventListener("pointerdown", onPress);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", invalidateBox);
      window.removeEventListener("blur", onLeave);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      motionQuery.removeEventListener("change", start);
    };
  }, [tide]);

  return <canvas ref={canvasRef} className="field-hero__dots" aria-hidden />;
}
