"use client";

import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { PageHero } from "@/components/sections/site-page/page-hero";
import { ClientResults } from "@/components/ui/client-results";
import { Reveal } from "@/components/ui/motion-primitives";
import "@/components/sections/site-page/site-page.css";

export function TestimonialsPageSection() {
  const t = useTranslations("workPage");

  return (
    <>
      <PageHero variant="field" kicker={t("kicker")} title={t("title")} body={t("intro")} />
      <div className="sp-below">
        <section className="sp-section">
          <div className="sp-shell">
            <ClientResults />
          </div>
        </section>

        <section className="sp-section sp-close">
          <div className="sp-shell sp-shell--narrow">
            <Reveal className="sp-close__panel" y={22} scale={0.99} duration={0.76}>
              <h2 className="sp-close__title">{t("nextTitle")}</h2>
              <p className="sp-close__body">{t("nextBody")}</p>
              <div className="sp-close__actions">
                <Link href="/contact" className="sp-btn" data-conversion="contact">
                  {t("cta")}
                </Link>
                <Link href="/analysis" data-conversion="sample" className="sp-link">
                  {t("reviewsLink")}
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      </div>
    </>
  );
}
