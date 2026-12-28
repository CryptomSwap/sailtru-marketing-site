"use client";

import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { PageHero } from "@/components/sections/site-page/page-hero";
import { PageBreadcrumbs } from "@/components/sections/page-breadcrumbs";
import { ProofNearCta } from "@/components/sections/proof-near-cta";
import { SiteNapFooter } from "@/components/layout/site-nap-footer";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/ui/motion-primitives";
import { EMAIL, FOUNDER_GIVEN_NAME, LINKEDIN_URL, TELEGRAM_URL } from "@/lib/business";
import "@/components/sections/site-page/site-page.css";

const PILLARS = ["observe", "understand", "build"] as const;

export function AboutPageSection() {
  const t = useTranslations("aboutPage");
  const tNap = useTranslations("nap");

  return (
    <>
      <PageHero jellyfish variant="field" kicker={t("kicker")} title={t("title")} body={t("answer")} />
      <div className="sp-below">
        <div className="sp-shell">
          <PageBreadcrumbs
            items={[
              { label: tNap("home"), href: "/" },
              { label: t("kicker") }
            ]}
          />
        </div>
        <section className="sp-section">
          <div className="sp-shell sp-shell--narrow">
            <p className="sp-eyebrow sp-eyebrow--brand">{t("storyKicker")}</p>
            <h2 className="sp-heading">{t("storyTitle")}</h2>
            <p className="sp-lede">{t("storyBody")}</p>
          </div>
        </section>
        <section className="sp-section">
          <div className="sp-shell">
            <StaggerGroup as="ol" className="sp-method__steps" stagger={0.09} delayChildren={0.04}>
              {PILLARS.map((key, index) => (
                <StaggerItem key={key} as="li" className="sp-method__step">
                  <span className="sp-method__index" aria-hidden>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="sp-method__title">{t(`pillars.${key}.title`)}</h3>
                  <p className="sp-method__body">{t(`pillars.${key}.body`)}</p>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </section>
        <section className="sp-section">
          <div className="sp-shell sp-shell--narrow">
            <p className="sp-eyebrow">{t("bioKicker")}</p>
            <h2 className="sp-heading">{t("bioTitle", { name: FOUNDER_GIVEN_NAME })}</h2>
            <p className="sp-lede">{t("bioBody", { name: FOUNDER_GIVEN_NAME })}</p>
            <p className="sp-lede">
              <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer" className="sp-link">
                {t("telegram")}
              </a>
              {" · "}
              <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="sp-link">
                LinkedIn
              </a>
              {" · "}
              <a href={`mailto:${EMAIL}`} className="sp-link" data-conversion="email">
                {EMAIL}
              </a>
            </p>
          </div>
        </section>
        <section className="sp-section sp-close">
          <div className="sp-shell sp-shell--narrow">
            <Reveal className="sp-close__panel" y={22} scale={0.99} duration={0.76}>
              <h2 className="sp-close__title">{t("ctaTitle")}</h2>
              <p className="sp-close__body">{t("ctaBody")}</p>
              <ProofNearCta />
              <div className="sp-close__actions">
                <Link href="/contact" className="sp-btn" data-conversion="contact">
                  {t("cta")}
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      </div>
      <SiteNapFooter />
    </>
  );
}
