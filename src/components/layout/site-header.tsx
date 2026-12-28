"use client";

import { useMobileMenu } from "./use-mobile-menu";
import { getPathname, Link, usePathname } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { routing, type Locale } from "@/i18n/routing";
import { SiteBrandLockup } from "@/components/brand/site-brand-lockup";
import "./site-header-mobile.css";

type SiteHeaderProps = {
  compact?: boolean;
  company?: boolean;
};

export function SiteHeader(props: SiteHeaderProps) {
  const locale = useLocale();
  const pathname = usePathname();
  return <HeaderNavigation key={`${locale}:${pathname}`} {...props} />;
}

function HeaderNavigation({ compact = false, company = false }: SiteHeaderProps) {
  const tNav = useTranslations("nav");
  const tStory = useTranslations("harbor.header");
  const tCommon = useTranslations("common");
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const { header, menuButton, menuOpen, setMenuOpen } = useMobileMenu(company ? 980 : 900);

  const navItems = company ? [
    { label: tStory("how"), href: "#top" as const },
    { label: tStory("report"), href: "#sample-report" as const },
    { label: tNav("work"), href: "/work" as const },
    { label: tNav("project"), href: "/contact?intent=project" as const }
  ] : [
    { label: tNav("home"), href: "/" as const },
    { label: tNav("services"), href: "/services" as const },
    { label: tNav("about"), href: "/about" as const },
    { label: tNav("work"), href: "/work" as const },
    { label: tNav("beginDiagnosis"), href: "/contact" as const }
  ];

  const alternateLocale = routing.locales.find((l) => l !== locale) ?? routing.defaultLocale;

  // Switching languages must reload the root document so lang, dir and the font agree.
  const alternatePath = getPathname({ href: pathname, locale: alternateLocale });
  const showReview = !company && pathname !== "/contact";

  return (
    <header ref={header} className={`site-header site-header--v2 ${compact ? "site-header--compact" : ""}`}>
      <Link href="/" className="site-header__brand" aria-label={tCommon("brandHome")}>
        <SiteBrandLockup className="site-header__logo" priority />
      </Link>

      <nav
        id="site-primary-nav"
        aria-label={tCommon("primaryNav")}
        className={`site-header__links${menuOpen ? " is-open" : ""}`}
        data-lenis-prevent={menuOpen ? "" : undefined}
      >
        {navItems.map((item) => {
          if (item.href.startsWith("#")) {
            return (
              <a
                key={item.href}
                href={item.href}
                data-story-enter={item.href === "#top" ? "" : undefined}
                onClick={() => setMenuOpen(false)}
                className="site-header__link"
              >
                {item.label}
              </a>
            );
          }
          if (item.href === "/contact" && !showReview) return null;
          const isActive =
            item.href === "/services"
              ? pathname === "/services"
              : item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              data-conversion={item.href === "/contact?intent=project" ? "project" : item.href === "/contact" ? "review" : undefined}
              className={`site-header__link${!company && item.href === "/contact" ? " site-header__link--cta" : ""}${isActive ? " site-header__link--active" : ""}`}
            >
              {item.label}
            </Link>
          );
        })}
        <a
          href={alternatePath}
          hrefLang={alternateLocale}
          className="site-header__link site-header__link--locale"
          aria-label={tCommon("localeSwitch")}
        >
          {alternateLocale === "he" ? tCommon("localeHe") : tCommon("localeEn")}
        </a>
      </nav>

      <div className="site-header__actions">
        <a
          href={alternatePath}
          hrefLang={alternateLocale}
          className="site-header__locale"
          aria-label={tCommon("localeSwitch")}
        >
          {alternateLocale === "he" ? tCommon("localeHe") : tCommon("localeEn")}
        </a>
        {showReview && <Link href="/contact" data-conversion="review" className="site-header__cta">
          {tNav("beginDiagnosis")}
        </Link>}
      </div>

      <button
        ref={menuButton}
        type="button"
        className="site-header__menu"
        aria-expanded={menuOpen}
        aria-controls="site-primary-nav"
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span className="sr-only">{menuOpen ? tCommon("closeMenu") : tCommon("openMenu")}</span>
        <span className="site-header__menu-bars" aria-hidden />
      </button>
    </header>
  );
}
