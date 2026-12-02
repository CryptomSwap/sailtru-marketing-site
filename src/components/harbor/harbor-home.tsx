import type { ReactNode } from "react";
import { HarborHeader } from "./harbor-header";
import { HarborStory } from "./harbor-story";
import {
  BuildSection,
  ClosingSection,
  FaqSection,
  HarborFooter,
  ManifestoBand,
  ProofSection,
  SampleReportSection
} from "./harbor-sections";
import "@/components/sections/home-v2/mobile-home.css";
import "./harbor.css";
import "./story-demos.css";
import "./site-finish.css";
import "./report-workspace.css";
import "@/components/ui/motion-polish.css";

/** Selector of the cobalt hero that opens /en and /he. */
const HERO_SELECTOR = "#hero";

/**
 * The SailTru homepage: one illustrated harbor story, then the conversion paths.
 *
 * With `hero` (the cobalt above-the-fold section) the hero comes first, outside
 * the harbor's own theme, and the harbor story follows directly below it.
 * Without it the story opens the page. `scene3d` turns on the 3D harbor
 * (the SVG harbor stays as the reduced-motion / no-WebGL / error fallback).
 */
export function HarborHome({ skipLabel, hero, scene3d = false }: { skipLabel: string; hero?: ReactNode; scene3d?: boolean }) {
  return (
    <>
      <div className={`harbor${hero ? " harbor--below-hero" : ""}`}>
        {hero ? null : (
          <a href="#main-content" className="harbor-skip">
            {skipLabel}
          </a>
        )}
        <noscript>
          {/* Without JavaScript the story keeps its stacked, fully readable layout. */}
          <style>{`.hs-stage,.hs-track{display:none!important}.hs-deck{position:static!important;height:auto!important;margin-top:0!important}.hs-step{position:static!important;min-height:auto!important;padding:56px var(--gutter)!important}.hs-step__pin{position:static!important;height:auto!important;width:auto!important;opacity:1!important;transform:none!important;padding:0!important}.hs-word,.hs-line{opacity:1!important;transform:none!important}.hs-step__demo{position:static!important;width:auto!important;height:auto!important;margin:28px 0 0!important;clip:auto!important;overflow:visible!important;white-space:normal!important}`}</style>
        </noscript>
        <HarborHeader afterHero={hero ? HERO_SELECTOR : undefined} />
        <main id="main-content" className="harbor-main">
          <HarborStory belowHero={Boolean(hero)} scene3d={scene3d} hero={hero} />
          <ManifestoBand />
          <SampleReportSection />
          <BuildSection />
          <ProofSection />
          <FaqSection />
          <ClosingSection />
        </main>
        <HarborFooter />
      </div>
    </>
  );
}

