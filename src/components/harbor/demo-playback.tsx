"use client";

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";

// Timings include reading time. Each movement ends at a real element in the
// current screen, including after a resize, a language switch or a manual jump.
const sequence = [
  ["overview", 1500, 0, "chart"],
  ["inspect", 1850, 0, "point"],
  ["finding", 2650, 0, "finding"],
  ["focus", 900, 0, "input"],
  ["type", 3200, 0, "input"],
  ["send", 1100, 0, "action"],
  ["search", 1250, 1, "agent"],
  ["answer", 3400, 1, "answer"],
  ["openSource", 1000, 1, "source"],
  ["evidence", 3200, 1, "quote"],
  ["review", 1000, 1, "action"],
  ["changes", 3900, 2, "revision"],
  ["openPreview", 950, 2, "preview"],
  ["preview", 1300, 2, "initial"],
  ["choose", 1050, 2, "option"],
  ["verify", 2200, 2, "page"],
  ["approve", 1100, 2, "action"],
  ["publish", 1400, 2, "action"],
  ["done", 0, 3, "result"]
] as const;
export type Cue = typeof sequence[number][0];
const clicks: Cue[] = ["focus", "send", "openSource", "review", "openPreview", "choose", "approve"];
const stops: Cue[] = ["send", "answer", "changes", "done"];
const duration = sequence.reduce((sum, [, ms]) => sum + ms, 0);

export function useWalkthrough() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [paused, setPaused] = useState(false);
  const [index, setIndex] = useState(0);
  const [run, setRun] = useState(0);
  const [session, setSession] = useState(0);
  const [cue, ms, screen, target] = sequence[index];
  const elapsed = sequence.slice(0, index).reduce((sum, [, delay]) => sum + delay, 0);
  const remaining = useRef({ index, run, delay: ms as number });
  const ended = cue === "done";
  const playing = !paused && !ended && !reduced;
  const running = playing && visible;

  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;
    function update() {
      setVisible(inView && !document.hidden);
      setReduced(preference.matches);
    }
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= .5;
      update();
    }, { threshold: .5 });
    observer.observe(ref.current!);
    document.addEventListener("visibilitychange", update);
    preference.addEventListener("change", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      preference.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (!running) return;
    const held = remaining.current;
    const delay = held.index === index && held.run === run ? held.delay : ms;
    const start = performance.now();
    const id = window.setTimeout(() => setIndex(index + 1), delay);
    return () => {
      clearTimeout(id);
      remaining.current = { index, run, delay: Math.max(0, delay - (performance.now() - start)) };
    };
  }, [index, ms, run, running]);

  function jump(next: Cue, autoplay = false) {
    setPaused(!autoplay);
    setIndex(sequence.findIndex(([name]) => name === next));
    setRun(id => id + 1);
  }
  function replay() {
    setSession(id => id + 1);
    jump("overview", true);
  }
  return { ref, screen, cue, running, playing, reduced, ended, jump, replay, run, session,
    goTo: (step: number) => jump(stops[step]),
    toggle: () => ended ? replay() : setPaused(!paused),
    progress: elapsed / duration, interval: ms / duration, ms,
    pointer: { target, click: clicks.includes(cue), ms, running, visible: playing && visible } };
}

// The pointer stays mounted across screens. Its path bends a little on long
// moves, eases into a control and holds there until the simulated click.
export function DemoPointer({ root, state }: {
  root: RefObject<HTMLDivElement | null>;
  state: ReturnType<typeof useWalkthrough>["pointer"];
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const { target, click, ms, running, visible } = state;

  useLayoutEffect(() => {
    const app = root.current;
    const cursor = ref.current;
    const el = app?.querySelector<HTMLElement>(`[data-aim="${target}"]`);
    if (!app || !cursor || !el) return;
    const rtl = getComputedStyle(app).direction === "rtl";
    const move = (animate: boolean) => {
      const box = app.getBoundingClientRect();
      const rect = el.getBoundingClientRect();
      // Keep Mia clear of the copy and the interactive product preview.
      const reading = ["quote","answer","revision","input","agent","finding"].includes(target);
      const offset = target === "source" ? rect.width - 9
        : reading ? rect.width - 5 : rect.width / 2;
      const x = (rtl ? rect.right - offset : rect.left + offset) - box.left;
      const y = rect.top - box.top + (target === "revision" ? 10 :
        reading || target === "page" ? rect.height : rect.height / 2);
      const position = (a: number, b: number) => `translate3d(${a}px,${b}px,0)`;
      const current = cursor.getBoundingClientRect();
      const fromX = current.left - box.left;
      const fromY = current.top - box.top;
      const distance = Math.hypot(x - fromX, y - fromY);
      cursor.style.transform = position(x,y);
      cursor.getAnimations().forEach(a => a.cancel());
      if (!animate || distance < 4) return;
      const bend = Math.min(28, distance * .09);
      cursor.animate([
        { transform: position(fromX, fromY) },
        { transform: position((x+fromX)/2 + bend, (y+fromY)/2 - bend) },
        { transform: position(x,y) }
      ], { duration: Math.min(730, 360 + distance * .66), easing: "cubic-bezier(.32,.05,.19,1)" });
    };
    move(Boolean(cursor.style.transform));
    let initial = true;
    const observer = new ResizeObserver(() => {
      if (!initial) move(false);
      initial = false;
    });
    observer.observe(app);
    observer.observe(el);
    return () => observer.disconnect();
  }, [root, target]);

  useLayoutEffect(() => {
    ref.current?.getAnimations().forEach(a => running ? a.play() : a.pause());
  }, [running, target]);

  return <span className="sd-pointer" aria-hidden="true" ref={ref} data-show={visible}>
    <svg width="23" height="26" viewBox="0 0 26 29"><path d="M2 2L23 17L13 18L8 27Z" fill="#112966" stroke="white" strokeWidth="2" strokeLinejoin="round" /></svg>
    {click && <i key={target} style={{ animationDelay: (ms - 300) + "ms" }} />}
    <b>Mia</b>
  </span>;
}
