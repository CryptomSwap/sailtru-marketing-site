"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { SiteHeader } from "@/components/layout/site-header";
import { Link } from "@/i18n/navigation";
import { AccentText } from "@/components/ui/accent-text";
import { ServicePreview } from "./service-preview";
import { HeroDotField } from "./hero-dot-field";
import { useCobaltEntranceBusy } from "./use-cobalt-arrival";
import { HeroScanSequence } from "./hero-scan-sequence";
import "./home-v2.css";
import "./field-hero-ref.css";
import "./company-hero.css";
import "@/components/ui/motion-polish.css";

gsap.registerPlugin(useGSAP);

const services = ["analysis", "solutions", "studio"] as const;
type Service = (typeof services)[number];

export function CompanyHero() {
  const t = useTranslations("companyHero");
  const common = useTranslations("common");
  const rtl = useLocale() === "he";
  const [active, setActive] = useState<Service>("analysis");
  const stageRef = useRef<HTMLDivElement>(null);
  const gliderRef = useRef<HTMLSpanElement>(null);
  const previous = useRef<Service>("analysis");
  const booted = useRef(false);
  const entranceBusy = useCobaltEntranceBusy();

  function navigateTabs(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = {
      ArrowRight: index + (rtl ? -1 : 1),
      ArrowLeft: index + (rtl ? 1 : -1),
      Home: 0,
      End: services.length - 1
    }[event.key as "ArrowRight" | "ArrowLeft" | "Home" | "End"];
    if (next === undefined) return;
    event.preventDefault();
    const service = services[(next + services.length) % services.length];
    setActive(service);
    document.getElementById(`tab-${service}`)?.focus();
  }

  // Keep the tab glider horizontally locked to the active button on resize without animating
  useEffect(() => {
    const stage = stageRef.current;
    const glider = gliderRef.current;
    if (!stage || !glider) return;
    const tablist = stage.querySelector<HTMLElement>(".company-tabs");
    if (!tablist) return;

    const syncInstant = () => {
      const tab = stage.querySelector<HTMLButtonElement>(`#tab-${active}`);
      if (!tab) return;
      const box = tab.getBoundingClientRect();
      const frame = tablist.getBoundingClientRect();
      gsap.set(glider, { x: box.left - frame.left, width: box.width });
    };

    const ro = new ResizeObserver(syncInstant);
    ro.observe(tablist);
    return () => ro.disconnect();
  }, [active, rtl]);

  // Single unified owner for first-paint entrance and directional tab switches
  useGSAP(
    () => {
      const stage = stageRef.current;
      const glider = gliderRef.current;
      if (!stage) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const tab = stage.querySelector<HTMLButtonElement>(`#tab-${active}`);

      if (tab && glider && tab.parentElement) {
        const box = tab.getBoundingClientRect();
        const frame = tab.parentElement.getBoundingClientRect();
        const pos = { x: box.left - frame.left, width: box.width };
        if (!booted.current || reduced) {
          gsap.set(glider, pos);
        } else {
          gsap.to(glider, {
            ...pos,
            duration: 0.5,
            ease: "power4.out",
            overwrite: "auto"
          });
        }
      }

      const panes = services.map((service) => stage.querySelector<HTMLElement>(`#panel-${service}`));

      // Initial mount choreography (runs once; never touches [data-arrival-services])
      if (!booted.current) {
        booted.current = true;
        previous.current = active;

        panes.forEach((pane, i) => {
          if (!pane) return;
          const on = services[i] === active;
          gsap.set(pane, { autoAlpha: on ? 1 : 0, y: 0 });
        });

        if (reduced) return;

        const tabs = stage.querySelector<HTMLElement>(".company-tabs");
        const activeItems = stage.querySelectorAll<HTMLElement>(`#panel-${active} [data-hero-stagger]`);
        const deviceRig = stage.querySelector<HTMLElement>(".preview-rig");

        const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
        if (tabs) {
          tl.fromTo(tabs, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.6, clearProps: "transform,opacity" }, 0.04);
        }
        if (activeItems.length) {
          tl.fromTo(
            activeItems,
            { opacity: 0, y: 18 },
            { opacity: 1, y: 0, duration: 0.72, stagger: 0.075, clearProps: "transform,opacity" },
            0.1
          );
        }
        if (deviceRig) {
          tl.fromTo(
            deviceRig,
            { opacity: 0, y: 22, scale: 0.985 },
            { opacity: 1, y: 0, scale: 1, duration: 0.85, clearProps: "transform,opacity" },
            0.16
          );
        }
        return;
      }

      const from = previous.current;
      const going = services.indexOf(active) - services.indexOf(from);
      const dir = (rtl ? -1 : 1) * (going === 0 ? 1 : Math.sign(going));

      panes.forEach((pane, i) => {
        if (!pane) return;
        const items = pane.querySelectorAll<HTMLElement>("[data-hero-stagger]");
        gsap.killTweensOf([pane, ...Array.from(items)]);
        const on = services[i] === active;

        if (from === active || reduced) {
          gsap.set(pane, { autoAlpha: on ? 1 : 0, y: 0 });
          gsap.set(items, { clearProps: "transform,opacity" });
          return;
        }

        if (on) {
          gsap.set(pane, { autoAlpha: 1, y: 0 });
          gsap.fromTo(
            items,
            { opacity: 0, y: 16 * dir },
            {
              opacity: 1,
              y: 0,
              duration: 0.56,
              stagger: 0.055,
              ease: "power4.out",
              delay: 0.08,
              clearProps: "transform,opacity"
            }
          );
        } else if (services[i] === from) {
          gsap.set(items, { clearProps: "transform,opacity" });
          gsap.to(pane, { autoAlpha: 0, y: -12 * dir, duration: 0.22, ease: "power2.in" });
        } else {
          gsap.set(pane, { autoAlpha: 0, y: 0 });
          gsap.set(items, { clearProps: "transform,opacity" });
        }
      });

      previous.current = active;
    },
    { scope: stageRef, dependencies: [active, rtl], revertOnUpdate: false }
  );

  return (
    <section id="hero" className="field-hero field-hero--ref company-hero">
      <a className="sr-only focus:not-sr-only" href="#observe">
        {common("skipToContent")}
      </a>
      <HeroDotField maxFps={entranceBusy ? 30 : undefined} />
      <div className="company-shell">
        <SiteHeader company />
        <div id="observe" className="company-stage" data-service={active} ref={stageRef}>
          <div className="company-entry">
            <div className="company-tabs" role="tablist" aria-label={t("services")}>
              <span className="company-tabs__glider" ref={gliderRef} aria-hidden="true" />
              {services.map((service, index) => (
                <button
                  key={service}
                  type="button"
                  role="tab"
                  id={`tab-${service}`}
                  aria-controls={`panel-${service}`}
                  aria-selected={active === service}
                  tabIndex={active === service ? 0 : -1}
                  onClick={() => setActive(service)}
                  onKeyDown={(event) => navigateTabs(event, index)}
                >
                  <span className="company-tab-dot" aria-hidden="true" />
                  {t(`${service}.label`)}
                </button>
              ))}
            </div>
            <div className="field-main company-copy">
              {services.map((service) => (
                <div
                  key={service}
                  role="tabpanel"
                  id={`panel-${service}`}
                  aria-labelledby={`tab-${service}`}
                  aria-hidden={active !== service}
                  inert={active !== service ? true : undefined}
                >
                  <h1 data-hero-stagger="">
                    {t(`${service}.lead`).includes("[[") ? (
                      <AccentText text={t(`${service}.lead`)} as="em" />
                    ) : (
                      <>
                        {t(`${service}.lead`)} <em>{t(`${service}.accent`)}</em>
                      </>
                    )}
                  </h1>
                  <p data-hero-stagger="">{t(`${service}.line`)}</p>
                  {service === "analysis" ? (
                    <div className="company-pane__action" data-hero-stagger="">
                      <HeroScanSequence simpleEntry />
                      <Link className="company-report" prefetch={false} href="/analysis#sample-report">
                        {t("analysis.report")}
                      </Link>
                    </div>
                  ) : (
                    <div className="company-pane__action" data-hero-stagger="">
                      <a
                        className="company-action"
                        href={`mailto:team@sailtru.com?subject=${encodeURIComponent(t(`${service}.subject`))}&body=${encodeURIComponent(t(`${service}.brief`))}`}
                        data-conversion="email"
                      >
                        {t(`${service}.cta`)}
                      </a>
                    </div>
                  )}
                  <p className="company-proof" data-hero-stagger="">
                    <Link href="/reviews">{t("proof")}</Link>
                  </p>
                </div>
              ))}
            </div>
          </div>
          <ServicePreview service={active} pauseMotion={entranceBusy} />
        </div>
      </div>
    </section>
  );
}
