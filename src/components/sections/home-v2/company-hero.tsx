"use client";

import { useTranslations } from "next-intl";
import { SiteHeader } from "@/components/layout/site-header";
import { Link } from "@/i18n/navigation";
import { AccentText } from "@/components/ui/accent-text";
import { HeroDotField } from "./hero-dot-field";
import { HomepageScan } from "./homepage-scan";
import "./home-v2.css";
import "./field-hero-ref.css";
import "./company-hero.css";
import "@/components/ui/motion-polish.css";

export function CompanyHero() {
  const t = useTranslations("companyHero");
  const common = useTranslations("common");

  return (
    <div className="home-cobalt-field">
      <section id="hero" className="field-hero field-hero--ref company-hero">
        <a className="harbor-skip" href="#observe">
          {common("skipToContent")}
        </a>
        <div className="company-sky" aria-hidden="true" />
        <HeroDotField tide />
        <div className="company-shell">
          <SiteHeader company />
          <div id="observe" className="company-stage" tabIndex={-1}>
            <div className="field-main company-copy">
              <h1><AccentText text={t("analysis.lead")} /></h1>
              <p className="company-lede">
                {t.rich("analysis.line", { strong: (words) => <strong>{words}</strong> })}
              </p>
            </div>
            <div className="company-entry" data-arrival-services="">
              <HomepageScan />
              <Link className="company-proof" href="/work" data-conversion="work">
                <strong dir="ltr">+275%</strong>
                <span><b>{t("proof")} <i aria-hidden="true">↗</i></b>{t("attribution")}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
