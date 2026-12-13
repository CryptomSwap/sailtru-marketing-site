"use client";

import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { PageHero } from "@/components/sections/site-page/page-hero";
import { PageBreadcrumbs } from "@/components/sections/page-breadcrumbs";
import { ProofNearCta } from "@/components/sections/proof-near-cta";
import { SiteNapFooter } from "@/components/layout/site-nap-footer";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/ui/motion-primitives";
import "@/components/sections/site-page/site-page.css";

export function ReviewsPageSection() {
  const t = useTranslations("reviewsPage");
  const tNap = useTranslations("nap");
  const items = t.raw("testimonials") as Array<{ quote: string; attribution: string; metric?: string }>;

  return (
    <>
      <PageHero variant="field" kicker={t("kicker")} title={t("title")} body={t("answer")} />
      <div className="sp-below">
        <div className="sp-shell">
          <PageBreadcrumbs items={[{ label: tNap("home"), href: "/" }, { label: t("kicker") }]} />
        </div>
        <section className="sp-section">
          <div className="sp-shell sp-shell--narrow">
            <p className="sp-lede">{t("transparency")}</p>
            <StaggerGroup className="sp-blocks" stagger={0.11} delayChildren={0.04}>
              {items.map((item) => (
                <StaggerItem key={item.attribution} as="blockquote" className="sp-quote">
                  {item.metric ? <p className="sp-row__metric">{item.metric}</p> : null}
                  <p>&ldquo;{item.quote}&rdquo;</p>
                  <cite>{item.attribution}</cite>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </section>
        <section className="sp-section sp-close">
          <div className="sp-shell sp-shell--narrow">
            <Reveal className="sp-close__panel" y={22} scale={0.99} duration={0.76}>
              <h2 className="sp-close__title">{t("ctaTitle")}</h2>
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
