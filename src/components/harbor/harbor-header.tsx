"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { SPRING_INDICATOR } from "@/components/ui/motion-primitives";
import { SiteBrandLockup } from "@/components/brand/site-brand-lockup";
import { CobaltArrival, HeaderReveal } from "./story-model";

const SECTION_IDS = ["#find", "#sample-report", "#build-examples", "#work"] as const;

/**
 * `afterHero` is a selector for a hero above the story. While that hero (which
 * carries its own header) is on screen this header stays out of the way.
 */
export function HarborHeader({ afterHero }: { afterHero?: string }) {
  const t = useTranslations("harbor.header");
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(!afterHero);
  const [scrolled, setScrolled] = useState(false);
  const [activeHref, setActiveHref] = useState<string | null>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const alternate = routing.locales.find((l) => l !== locale) ?? routing.defaultLocale;

  useEffect(() => {
    document.body.classList.toggle("nav-open", open);
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.classList.remove("nav-open");
    };
  }, [open]);

  // Hairline GPU reading progress bar (reads cached maxScroll measured on resize)
  useEffect(() => {
    const bar = progressRef.current;
    if (!bar) return;
    let maxScroll = 1;
    let raf = 0;

    const measureDoc = () => {
      maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      paint();
    };

    const paint = () => {
      raf = 0;
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
      setScrolled(window.scrollY > 24);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };

    measureDoc();
    const ro = new ResizeObserver(measureDoc);
    ro.observe(document.documentElement);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measureDoc);
    return () => {
      ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measureDoc);
    };
  }, []);

  // Track which major section is currently in view for the gliding nav highlight
  useEffect(() => {
    const targets = SECTION_IDS.map((href) => ({
      href,
      el: document.querySelector<HTMLElement>(href)
    })).filter((entry): entry is { href: (typeof SECTION_IDS)[number]; el: HTMLElement } => Boolean(entry.el));

    if (!targets.length) return;
    const visible = new Map<string, number>();

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const href = `#${entry.target.id}`;
          if (entry.isIntersecting) {
            visible.set(href, entry.intersectionRatio);
          } else {
            visible.delete(href);
          }
        }
        let best: string | null = null;
        let bestScore = -1;
        for (const [href, ratio] of visible.entries()) {
          if (ratio > bestScore) {
            bestScore = ratio;
            best = href;
          }
        }
        if (best) setActiveHref(best);
      },
      { rootMargin: "-25% 0px -45% 0px", threshold: [0, 0.15, 0.35, 0.6] }
    );

    targets.forEach(({ el }) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!afterHero) return;
    const hero = document.querySelector(afterHero);
    if (!hero) return;
    const story = hero.closest<HTMLElement>(".hs--cobalt-arrival");
    const stage = story?.querySelector<HTMLElement>(".hs-stage") ?? null;
    /** The scroll position from which the header shows, measured on resize (scrolling never reads layout). */
    let revealAt = 0;
    const measure = () => {
      const bar = document.querySelector(".hh__bar")?.getBoundingClientRect().height ?? 64;
      const cinematic = Boolean(stage) && getComputedStyle(stage!).display !== "none";
      if (cinematic) {
        // On the cinematic stage the cobalt hero dissolves in place: the header shows once it is gone.
        revealAt = story!.getBoundingClientRect().top + window.scrollY + window.innerHeight * CobaltArrival.LENGTH * CobaltArrival.HERO[1];
      } else {
        // Stacked: once the hero has scrolled up behind the header.
        const bottom = hero.getBoundingClientRect().bottom + window.scrollY;
        revealAt = bottom - bar;
      }
      update();
    };
    const update = () => setShown(HeaderReveal.isRevealed(revealAt - window.scrollY, 0));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(hero);
    if (story) ro.observe(story);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", measure);
    };
  }, [afterHero]);

  const close = () => setOpen(false);
  const links = [
    { href: "#find", label: t("how") },
    { href: "#sample-report", label: t("report") },
    { href: "#build-examples", label: t("build") },
    { href: "#work", label: t("work") }
  ];

  return (
    <header className={`hh${open ? " is-open" : ""}${shown ? "" : " is-parked"}${scrolled ? " is-scrolled" : ""}`}>
      <div className="hh__bar">
        <Link href="/" className="hh__brand" aria-label={t("home")} onClick={close}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <SiteBrandLockup tone="onLight" className="hh__logo" />
        </Link>
        {/* The open sheet scrolls natively (Lenis skips it); the closed bar doesn't interrupt smooth wheel scrolling. */}
        <nav id="hh-nav" className="hh__nav" aria-label={t("nav")} data-lenis-prevent={open ? "" : undefined}>
          <ul>
            {links.map((link) => {
              const isActive = activeHref === link.href;
              return (
                <li key={link.href}>
                  {isActive ? (
                    <motion.span
                      layoutId="hh-active-pill"
                      className="hh__active-pill"
                      transition={SPRING_INDICATOR}
                      aria-hidden="true"
                    />
                  ) : null}
                  <a href={link.href} className={isActive ? "is-active" : undefined} onClick={close}>
                    {link.label}
                  </a>
                </li>
              );
            })}
            <li className="hh__locale-item">
              <Link href={pathname} locale={alternate} className="hh__locale" aria-label={t("localeLabel")} onClick={close}>
                {t("locale")}
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hh__cta" onClick={close}>
                {t("contact")}
              </Link>
            </li>
          </ul>
        </nav>
        <button
          type="button"
          className="hh__menu"
          aria-expanded={open}
          aria-controls="hh-nav"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="sr-only">{open ? t("closeMenu") : t("openMenu")}</span>
          <span className="hh__bars" aria-hidden />
        </button>
      </div>
      <span ref={progressRef} className="hh__progress" aria-hidden="true" />
    </header>
  );
}
