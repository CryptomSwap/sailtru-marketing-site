"use client";

import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { PageHero } from "@/components/sections/site-page/page-hero";
import { PageBreadcrumbs } from "@/components/sections/page-breadcrumbs";
import { FaqBlock } from "@/components/sections/faq-block";
import { ProofNearCta } from "@/components/sections/proof-near-cta";
import { SiteNapFooter } from "@/components/layout/site-nap-footer";
import { Reveal } from "@/components/ui/motion-primitives";
import "@/components/sections/site-page/site-page.css";

export function FaqPageSection() {
  const t = useTranslations("faqPage");
  const tNap = useTranslations("nap");
  const items = t.raw("items") as Array<{ q: string; a: string }>;

  return (
    <>
      <PageHero jellyfish variant="field" kicker={t("kicker")} title={t("title")} body={t("answer")} />
      <div className="sp-below">
        <div className="sp-shell">
          <PageBreadcrumbs items={[{ label: tNap("home"), href: "/" }, { label: t("kicker") }]} />
        </div>
        <FaqBlock title={t("listTitle")} items={items} />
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
