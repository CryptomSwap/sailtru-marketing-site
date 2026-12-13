"use client";

import { useTranslations } from "next-intl";
import { Reveal } from "@/components/ui/motion-primitives";
import { ProofNearCta } from "@/components/sections/proof-near-cta";

const WHATSAPP_URL = "https://wa.me/972547634464";
const CONTACT_EMAIL = "team@sailtru.com";

export function ServicesContactSection() {
  const t = useTranslations("servicesPage.contact");

  return (
    <section id="services-contact" className="sp-section sp-close">
      <div className="sp-shell sp-shell--narrow">
        <Reveal className="sp-close__panel" y={22} scale={0.99} duration={0.76}>
          <p className="sp-eyebrow">{t("kicker")}</p>
          <h2 className="sp-close__title">{t("title")}</h2>
          <p className="sp-close__body">{t("body")}</p>
          <ProofNearCta />
          <div className="sp-close__actions">
            <a href={`mailto:${CONTACT_EMAIL}`} className="sp-btn" data-conversion="email">
              {t("emailCta")}
            </a>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="sp-link"
              data-conversion="whatsapp"
            >
              {t("whatsappCta")}
            </a>
          </div>
          <p className="sp-close__note">{t("note")}</p>
        </Reveal>
      </div>
    </section>
  );
}
