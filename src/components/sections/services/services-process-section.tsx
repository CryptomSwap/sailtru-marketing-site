"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { EASE_SILK, Reveal, SPRING_INDICATOR } from "@/components/ui/motion-primitives";

type ProcessStep = {
  label: string;
  title: string;
  body: string;
};

export function ServicesProcessSection() {
  const t = useTranslations("servicesPage.process");
  const steps = t.raw("steps") as ProcessStep[];
  const [activeIndex, setActiveIndex] = useState(0);
  const active = steps[activeIndex];

  return (
    <section id="services-process" className="sp-section">
      <div className="sp-shell">
        <Reveal as="header" className="sp-intro" y={20} duration={0.74}>
          <p className="sp-eyebrow">{t("kicker")}</p>
          <h2 className="sp-heading">{t("title")}</h2>
        </Reveal>

        <Reveal className="sp-process" delay={0.08} y={20} duration={0.76}>
          <div className="sp-process__rail" role="tablist" aria-orientation="vertical" aria-label={t("railLabel")}>
            {steps.map((step, index) => (
              <button
                key={step.label}
                type="button"
                role="tab"
                id={`service-step-${index}`}
                aria-controls="service-example"
                tabIndex={index === activeIndex ? 0 : -1}
                onKeyDown={(event) => {
                  const next = {
                    ArrowDown: (index + 1) % steps.length,
                    ArrowUp: (index + steps.length - 1) % steps.length,
                    Home: 0,
                    End: steps.length - 1
                  }[event.key];
                  if (next === undefined) return;
                  event.preventDefault();
                  setActiveIndex(next);
                  document.getElementById(`service-step-${next}`)?.focus();
                }}
                aria-selected={activeIndex === index}
                className={`sp-process__tab ${activeIndex === index ? "sp-process__tab--active" : ""}`}
                onClick={() => setActiveIndex(index)}
              >
                <span className="sp-process__tab-index">0{index + 1}</span>
                <span className="sp-process__tab-label">{step.label}</span>
                {activeIndex === index ? (
                  <motion.span
                    layoutId="sp-process-bar"
                    className="sp-process__tab-bar"
                    transition={SPRING_INDICATOR}
                    aria-hidden="true"
                  />
                ) : null}
              </button>
            ))}
          </div>

          <div className="sp-process__panel" role="tabpanel" id="service-example" tabIndex={0} aria-labelledby={`service-step-${activeIndex}`}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeIndex}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.3, ease: EASE_SILK }}
              >
                <h3 className="sp-process__panel-title">{active.title}</h3>
                <p className="sp-process__panel-body">{active.body}</p>
              </motion.div>
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
