"use client";

import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { PageHero } from "@/components/sections/site-page/page-hero";
import { ProofNearCta } from "@/components/sections/proof-near-cta";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/ui/motion-primitives";
import "@/components/sections/site-page/site-page.css";

export function TestimonialsPageSection() {
  const t = useTranslations("workPage");
  const items = t.raw("testimonials") as Array<{ quote: string; attribution: string }>;

  return (
    <>
      <PageHero variant="field" kicker={t("kicker")} title={t("title")} body={t("intro")} />
      <div className="sp-below">
        <section className="sp-section">
          <div className="sp-shell sp-shell--narrow">
            <StaggerGroup className="sp-blocks" stagger={0.11} delayChildren={0.04}>
              {items.map((item) => (
                <StaggerItem key={item.attribution} as="blockquote" className="sp-quote">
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
              <ProofNearCta />
              <div className="sp-close__actions">
                <Link href="/contact" className="sp-btn" data-conversion="contact">
                  {t("cta")}
                </Link>
                <Link href="/reviews" className="sp-link">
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
