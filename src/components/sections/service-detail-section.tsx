"use client";

import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { PageHero } from "@/components/sections/site-page/page-hero";
import { PageBreadcrumbs } from "@/components/sections/page-breadcrumbs";
import { FaqBlock } from "@/components/sections/faq-block";
import { ProofNearCta } from "@/components/sections/proof-near-cta";
import { SiteNapFooter } from "@/components/layout/site-nap-footer";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/ui/motion-primitives";
import { CALENDLY_URL } from "@/lib/business";
import "@/components/sections/site-page/site-page.css";

const BENEFIT_KEYS = ["visibility", "agents", "studio"] as const;
const STEP_KEYS = ["baseline", "prioritize", "ship", "measure"] as const;

export function ServiceDetailSection() {
  const t = useTranslations("serviceDetailPage");
  const tNap = useTranslations("nap");
  const faq = t.raw("faq") as Array<{ q: string; a: string }>;

  return (
    <>
      <PageHero variant="field" kicker={t("kicker")} title={t("title")} body={t("answer")} />
      <div className="sp-below">
        <div className="sp-shell">
          <PageBreadcrumbs
            items={[
              { label: tNap("home"), href: "/" },
              { label: tNap("services"), href: "/services" },
              { label: t("kicker") }
            ]}
          />
        </div>
        <section className="sp-section">
          <div className="sp-shell">
            <p className="sp-eyebrow">{t("benefitsKicker")}</p>
            <h2 className="sp-heading">{t("benefitsTitle")}</h2>
            <StaggerGroup as="ol" className="sp-rows" stagger={0.08} delayChildren={0.04}>
              {BENEFIT_KEYS.map((key, index) => (
                <StaggerItem key={key} as="li" className="sp-row">
                  <span className="sp-row__num" aria-hidden>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="sp-row__title">{t(`benefits.${key}.title`)}</h3>
                    <p className="sp-row__body">{t(`benefits.${key}.body`)}</p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </section>
        <section className="sp-section">
          <div className="sp-shell">
            <p className="sp-eyebrow">{t("processKicker")}</p>
            <h2 className="sp-heading">{t("processTitle")}</h2>
            <StaggerGroup as="ol" className="sp-method__steps" stagger={0.09} delayChildren={0.04}>
              {STEP_KEYS.map((key, index) => (
                <StaggerItem key={key} as="li" className="sp-method__step">
                  <span className="sp-method__index" aria-hidden>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="sp-method__title">{t(`process.${key}.title`)}</h3>
                  <p className="sp-method__body">{t(`process.${key}.body`)}</p>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </section>
        <section className="sp-section">
          <div className="sp-shell sp-shell--narrow">
            <h2 className="sp-heading">{t("proofTitle")}</h2>
            <ProofNearCta />
          </div>
        </section>
        <FaqBlock title={t("faqTitle")} items={faq} />
        <section className="sp-section sp-close">
          <div className="sp-shell sp-shell--narrow">
            <Reveal className="sp-close__panel" y={22} scale={0.99} duration={0.76}>
              <h2 className="sp-close__title">{t("ctaTitle")}</h2>
              <p className="sp-close__body">{t("ctaBody")}</p>
              <div className="sp-close__actions">
                <a
                  href={CALENDLY_URL}
                  className="sp-btn"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-conversion="calendly"
                >
                  {t("cta")}
                </a>
                <Link href="/contact" className="sp-link" data-conversion="contact">
                  {t("ctaSecondary")}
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
