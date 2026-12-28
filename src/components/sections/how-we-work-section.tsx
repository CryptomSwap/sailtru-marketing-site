"use client";

import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { PageHero } from "@/components/sections/site-page/page-hero";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/ui/motion-primitives";
import "@/components/sections/site-page/site-page.css";

const SECTION_KEYS = ["loop", "diagnosis", "implementation", "verification"] as const;

export function HowWeWorkSection() {
  const t = useTranslations("howWeWorkPage");

  return (
    <>
      <PageHero jellyfish variant="field" kicker={t("kicker")} title={t("title")} body={t("intro")} />
      <div className="sp-below">
        <section className="sp-section">
          <div className="sp-shell">
            <StaggerGroup as="ol" className="sp-method__steps" stagger={0.09} delayChildren={0.04}>
              {SECTION_KEYS.map((key, index) => (
                <StaggerItem key={key} as="li" className="sp-method__step">
                  <span className="sp-method__index" aria-hidden>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="sp-method__title">{t(`sections.${key}.title`)}</h3>
                  <p className="sp-method__body">{t(`sections.${key}.body`)}</p>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </section>

        <section className="sp-section sp-close">
          <div className="sp-shell sp-shell--narrow">
            <Reveal className="sp-close__panel" y={22} scale={0.99} duration={0.76}>
              <h2 className="sp-close__title">{t("nextTitle")}</h2>
              <div className="sp-close__actions">
                <Link href="/contact" className="sp-btn">
                  {t("cta")}
                </Link>
                <Link href="/analysis" className="sp-link">{t("example")}</Link>
              </div>
            </Reveal>
          </div>
        </section>
      </div>
    </>
  );
}
