"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { OceanDepths } from "@/components/ui/ocean-depths";
import { AccentText } from "@/components/ui/accent-text";
import { EASE_SILK, SiteSmoothScroll } from "@/components/ui/motion-primitives";
import "@/components/ui/motion-polish.css";

type PageHeroProps = {
  kicker?: string;
  title: string;
  body?: string;
  actions?: ReactNode;
  variant?: "field";
  jellyfish?: boolean;
};

export function PageHero({ kicker, title, body, actions, variant, jellyfish }: PageHeroProps) {
  const isField = variant === "field";

  return (
    <section className={`sp-hero${isField ? " sp-hero--field" : ""}`}>
      <SiteSmoothScroll />
      <OceanDepths jellyfish={jellyfish} />
      <div className="sp-hero__grain" aria-hidden />
      <div className="sp-hero__inner">
        <SiteHeader />
        <div className="sp-hero__content">
          {kicker ? (
            <motion.p
              className="sp-hero__kicker"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.62, delay: 0.04, ease: EASE_SILK }}
            >
              {kicker}
            </motion.p>
          ) : null}
          <motion.h1
            className="sp-hero__title"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.78, delay: 0.1, ease: EASE_SILK }}
          >
            <AccentText text={title} as="em" />
          </motion.h1>
          {body ? (
            <motion.p
              className="sp-hero__body"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.74, delay: 0.18, ease: EASE_SILK }}
            >
              {body}
            </motion.p>
          ) : null}
          {actions ? (
            <motion.div
              className="sp-hero__actions"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.25, ease: EASE_SILK }}
            >
              {actions}
            </motion.div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
