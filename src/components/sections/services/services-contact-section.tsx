"use client";

import { useTranslations } from "next-intl";
import { Reveal } from "@/components/ui/motion-primitives";
import { CALENDLY_URL, EMAIL as CONTACT_EMAIL } from "@/lib/business";

export function ServicesContactSection() {
  const t = useTranslations("servicesPage.contact");
  const closing = useTranslations("harbor.closing");

  return (
    <section id="services-contact" className="sp-section sp-close">
      <div className="sp-shell sp-shell--narrow">
        <Reveal className="sp-close__panel" y={22} scale={0.99} duration={0.76}>
          <p className="sp-eyebrow">{t("kicker")}</p>
          <h2 className="sp-close__title">{t("title")}</h2>
          <p className="sp-close__body">{t("body")}</p>
          <div className="sp-close__actions">
            <a href={`mailto:${CONTACT_EMAIL}`} className="sp-btn" data-conversion="email">
              {t("emailCta")}
            </a>
            <a
              href={CALENDLY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="sp-link"
              data-conversion="calendly"
            >
              {closing("calendly")}
            </a>
          </div>
          <p className="sp-close__note">{t("note")}</p>
        </Reveal>
      </div>
    </section>
  );
}
