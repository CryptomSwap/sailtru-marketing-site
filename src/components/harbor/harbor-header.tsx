"use client";

import { useEffect, useRef, useState } from "react";
import { useMobileMenu } from "@/components/layout/use-mobile-menu";
import { motion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { getPathname, Link, usePathname } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { SPRING_INDICATOR } from "@/components/ui/motion-primitives";
import { SiteBrandLockup } from "@/components/brand/site-brand-lockup";
import { CobaltArrival, HeaderReveal } from "./story-model";

const SECTION_IDS = ["#find", "#sample-report", "#work"] as const;

/**
 * `afterHero` is a selector for a hero above the story. While that hero (which
 * carries its own header) is on screen this header stays out of the way.
 */
export function HarborHeader({ afterHero, standalone = false }: { afterHero?: string; standalone?: boolean }) {
  const t = useTranslations("harbor.header");
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const { header, menuButton, menuOpen: open, setMenuOpen: setOpen } = useMobileMenu(960);
  const [onWater, setOnWater] = useState(!standalone);
  const [shown, setShown] = useState(!afterHero);
  const [scrolled, setScrolled] = useState(false);
  const [activeHref, setActiveHref] = useState<string | null>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const alternate = routing.locales.find((l) => l !== locale) ?? routing.defaultLocale;

  // Hairline GPU reading progress bar (reads cached maxScroll measured on resize)
  useEffect(() => {
    const bar = progressRef.current;
    if (!bar) return;
    let maxScroll = 1;

    const measureDoc = () => {
      maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      paint();
    };

    const paint = () => {
      // Scroll events already run once per frame. Read before the scene's
      // animation callback writes its masks and transforms.
      const y = window.scrollY;
      const ratio = Math.min(1, Math.max(0, y / maxScroll));
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
      setScrolled(y > 24);
    };

    measureDoc();
    const ro = new ResizeObserver(measureDoc);
    ro.observe(document.documentElement);
    window.addEventListener("scroll", paint, { passive: true });
    window.addEventListener("resize", measureDoc);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", paint);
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
          // The sticky chapter still intersects behind the descending camera.
          // Prefer the examples once they enter the reading area.
          if (href === "#find" && visible.size > 1) continue;
          if (ratio > bestScore) {
            bestScore = ratio;
            best = href;
          }
        }
        setActiveHref(best);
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
    // An anchor may land exactly at the bottom edge of the header.
    const water = new IntersectionObserver(([entry]) => setOnWater(entry.isIntersecting), {
      rootMargin: `-${(header.current?.offsetHeight ?? 72) + 1}px 0px 0px 0px`
    });
    if (story) water.observe(story);
    const stage = story?.querySelector<HTMLElement>(".hs-stage") ?? null;
    /** The scroll position from which the header shows, measured on resize (scrolling never reads layout). */
    let revealAt = 0;
    const measure = () => {
      // Match the anchor scroll margin, including the header's bottom border.
      const bar = header.current?.getBoundingClientRect().height ?? 64;
      const cinematic = Boolean(stage) && getComputedStyle(stage!).display !== "none";
      if (cinematic) {
        // On the cinematic stage the cobalt hero dissolves in place: the header shows once it is gone.
        revealAt = story!.getBoundingClientRect().top + window.scrollY + window.innerHeight * CobaltArrival.LENGTH * CobaltArrival.HERO[1];
      } else {
        // Stacked: once the hero has scrolled up behind the header.
        const bottom = hero.getBoundingClientRect().bottom + window.scrollY;
        revealAt = Math.floor(bottom - bar);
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
      water.disconnect();
      ro.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", measure);
    };
  }, [afterHero, header]);

  const close = () => setOpen(false);
  const links = standalone ? [
    { href: "/", label: t("home") },
    { href: "/services", label: t("build") },
    { href: "/work", label: t("work") }
  ] : [
    { href: "#find", label: t("how") },
    { href: "#sample-report", label: t("report") },
    { href: "#work", label: t("work") }
  ];

  return (
    <header ref={header} className={`hh${onWater ? " is-on-water" : ""}${open ? " is-open" : ""}${shown ? "" : " is-parked"}${scrolled ? " is-scrolled" : ""}`}>
      <div className="hh__bar">
        <Link href="/" className="hh__brand" aria-label={t("home")} onClick={close}>
          <SiteBrandLockup tone="onDark" className="hh__logo" />
        </Link>
        {/* The open sheet scrolls natively (Lenis skips it); the closed bar doesn't interrupt smooth wheel scrolling. */}
        <nav id="hh-nav" className="hh__nav" aria-label={t("nav")} data-lenis-prevent={open ? "" : undefined}>
          <ul>
            {links.map((link) => {
              if (standalone) {
                return <li key={link.href}><Link href={link.href} onClick={close}>{link.label}</Link></li>;
              }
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
                  <a href={link.href} data-conversion={link.href === "#sample-report" ? "sample" : undefined} className={isActive ? "is-active" : undefined} onClick={close}>
                    {link.label}
                  </a>
                </li>
              );
            })}
            <li className="hh__locale-item">
              <a href={getPathname({ href: pathname, locale: alternate })} hrefLang={alternate} className="hh__locale" aria-label={t("localeLabel")} onClick={close}>
                {t("locale")}
              </a>
            </li>
            <li>
              <Link href="/contact" data-conversion="review" className="hh__cta" onClick={close}>
                {t("contact")}
              </Link>
            </li>
          </ul>
        </nav>
        <button
          type="button"
          ref={menuButton}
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
