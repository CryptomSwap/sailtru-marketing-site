"use client";

import { useEffect, useRef, useState } from "react";
import type { Project } from "./demo-visibility";

export const projectsInOrder: Project[] = ["seats", "zoom", "hubspot"];
// The simulated run, timer and progress bar share a single playback clock.
// Hold the execution receipt briefly before the finished preview opens.
const workSeconds: Record<Project, number> = { seats: 8, zoom: 7, hubspot: 9 };
const receiptSeconds = 1.5;
const previewSeconds = 12;

export function useWalkthrough() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [paused, setPaused] = useState(false);
  const [session, setSession] = useState(0);
  const [position, setPosition] = useState({ project: projectsInOrder[0], seconds: 0 });
  const remaining = useRef({ position, delay: 1000 });
  const { project, seconds } = position;
  const workTime = workSeconds[project];
  const previewAt = workTime + receiptSeconds;
  const duration = previewAt + previewSeconds;
  const elapsed = reduced ? previewAt : seconds;
  const done = elapsed >= workTime;
  const previewReady = elapsed >= previewAt;
  const step = done ? 4 : elapsed < 2 ? 0 : elapsed < 4 ? 1 : elapsed < 5 ? 2 : 3;
  const interval = previewReady ? previewSeconds : done ? receiptSeconds : 1;
  const ms = interval * 1000;
  const running = visible && !paused && !reduced;

  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;
    function update() {
      setVisible(inView && !document.hidden);
      setReduced(preference.matches);
    }
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= .35;
      update();
    }, { threshold: .35 });
    observer.observe(ref.current!);
    document.addEventListener("visibilitychange", update);
    preference.addEventListener("change", update);
    update();
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      preference.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (!running) return;
    const held = remaining.current;
    const delay = held.position === position ? held.delay : ms;
    const start = performance.now();
    const id = window.setTimeout(() => {
      const next = projectsInOrder[(projectsInOrder.indexOf(project) + 1) % projectsInOrder.length];
      setPosition(previewReady
        ? { project: next, seconds: 0 }
        : { project, seconds: seconds + interval });
    }, delay);
    return () => {
      clearTimeout(id);
      remaining.current = { position, delay: Math.max(0, delay - (performance.now() - start)) };
    };
  }, [position, project, running, seconds, interval, ms, previewReady]);

  function play(id: Project) {
    setSession(n => n + 1);
    setPosition({ project: id, seconds: 0 });
    setPaused(false);
  }

  function showResult(id: Project) {
    setPosition({ project: id, seconds: workSeconds[id] + receiptSeconds });
    setPaused(true);
  }

  return {
    ref, project, reduced, paused, running, play, showResult, session,
    step, done, previewReady, seconds: Math.min(elapsed, workTime),
    pause: () => setPaused(true),
    toggle: () => setPaused(value => !value),
    replay: () => play(project),
    elapsed: elapsed / duration,
    interval: interval / duration,
    ms
  };
}
