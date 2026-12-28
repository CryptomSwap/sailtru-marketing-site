"use client";

import { useGSAP } from "@gsap/react";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { useRef } from "react";
import { useLocale } from "next-intl";
import { EASE_SILK } from "@/components/ui/motion-primitives";

import "./service-preview.css";
import { VisibilityWorkspace } from "./visibility-workspace";
import { SolutionsWorkspace } from "./solutions-workspace";
import { StudioWorkspace } from "./studio-workspace";

gsap.registerPlugin(useGSAP);

type Service = "analysis" | "solutions" | "studio";

const serviceUrls: Record<Service, string> = {
  analysis: "app.sailtru.com/visibility",
  solutions: "app.sailtru.com/agents",
  studio: "app.sailtru.com/studio",
};

export function ServicePreview({ service, pauseMotion = false }: { service: Service; pauseMotion?: boolean }) {
  const viewport = useRef<HTMLDivElement>(null);
  const booted = useRef(false);
  const rtl = useLocale() === "he";

  useGSAP(
    () => {
      const root = viewport.current;
      if (!root) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const panes = gsap.utils.toArray<HTMLElement>("[data-pane]");
      panes.forEach((pane) => {
        const on = pane.dataset.pane === service;
        gsap.killTweensOf(pane);
        if (!booted.current || reduced) {
          gsap.set(pane, { autoAlpha: on ? 1 : 0, xPercent: 0, scale: 1, pointerEvents: on ? "auto" : "none" });
        } else if (on) {
          gsap.fromTo(
            pane,
            { autoAlpha: 0, xPercent: rtl ? -2.8 : 2.8, scale: 0.986, pointerEvents: "auto" },
            { autoAlpha: 1, xPercent: 0, scale: 1, duration: 0.56, ease: "power4.out", delay: 0.06 }
          );
        } else {
          gsap.to(pane, {
            autoAlpha: 0,
            xPercent: rtl ? 2.4 : -2.4,
            scale: 0.99,
            pointerEvents: "none",
            duration: 0.22,
            ease: "power2.in",
          });
        }
      });
      booted.current = true;
    },
    { scope: viewport, dependencies: [service, rtl], revertOnUpdate: false }
  );

  const motionOn = (pane: Service) => service === pane && !pauseMotion;

  return (
    <figure className="service-preview service-preview--product" data-service={service} data-arrival-services="">
      <div className="preview-bloom" aria-hidden="true" />
      <div className="preview-rig">
        <div className="preview-device product-device">
          <div className="preview-chrome" aria-hidden="true">
            <i />
            <i />
            <i />
            <span>Sailtru</span>
            <span className="preview-chrome__url-slot">
              <AnimatePresence mode="wait" initial={false}>
                <motion.b
                  key={service}
                  initial={{ opacity: 0, y: 7 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -7 }}
                  transition={{ duration: 0.26, ease: EASE_SILK }}
                >
                  {serviceUrls[service]}
                </motion.b>
              </AnimatePresence>
            </span>
          </div>
          <div ref={viewport} className="preview-viewport product-viewport">
            <div data-pane="analysis" inert={service !== "analysis"} aria-hidden={service !== "analysis"} className="preview-pane">
              <VisibilityWorkspace />
            </div>
            <div data-pane="solutions" inert={service !== "solutions"} aria-hidden={service !== "solutions"} className="preview-pane">
              <SolutionsWorkspace playing={motionOn("solutions")} />
            </div>
            <div data-pane="studio" inert={service !== "studio"} aria-hidden={service !== "studio"} className="preview-pane">
              <StudioWorkspace playing={motionOn("studio")} />
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
}
