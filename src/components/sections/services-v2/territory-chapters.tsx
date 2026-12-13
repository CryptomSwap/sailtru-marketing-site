"use client";

import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/ui/motion-primitives";

const KEYS = ["found", "ahead", "automate", "build"] as const;

export function TerritoryChapters() {
  const t = useTranslations("servicesV2.chapters");

  return (
    <section id="territories" className="sp-section">
      <div className="sp-shell">
        <Reveal as="header" className="sp-intro" y={20} duration={0.74}>
          <p className="sp-eyebrow">{t("eyebrow")}</p>
          <h2 className="sp-heading">{t("title")}</h2>
          <p className="sp-lede">{t("lede")}</p>
        </Reveal>

        <StaggerGroup as="ol" className="sp-rows" stagger={0.085} delayChildren={0.04}>
          {KEYS.map((key, index) => (
            <StaggerItem key={key} as="li" className="sp-row">
              <span className="sp-row__num" aria-hidden>
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <p className="sp-row__name">{t(`${key}.name`)}</p>
                <h3 className="sp-row__title">{t(`${key}.title`)}</h3>
                <p className="sp-row__body">{t(`${key}.body`)}</p>
                <p className="sp-row__body">
                  <Link href="/services/ai-search-custom-ai-studio" className="sp-link">
                    {t("detailLink")}
                  </Link>
                </p>
              </div>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}
