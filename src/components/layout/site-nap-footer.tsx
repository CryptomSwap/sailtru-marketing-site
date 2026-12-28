"use client";

import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import {
  BUSINESS_NAME,
  CALENDLY_URL,
  EMAIL,
  INSTAGRAM_URL,
  LINKEDIN_URL,
  PHONE_DISPLAY,
  PHONE_E164,
  TELEGRAM_URL,
  WHATSAPP_URL
} from "@/lib/business";
import "@/components/sections/site-page/site-page.css";

export function SiteNapFooter() {
  const t = useTranslations("nap");

  const pages = useTranslations("harbor.footer");

  return (
    <footer className="sp-nap">
      <div className="sp-shell sp-nap__inner">
        <div className="sp-nap__brand">
          <p className="sp-nap__name">{BUSINESS_NAME}</p>
          <p className="sp-nap__tag">{t("tagline")}</p>
        </div>
        <nav className="sp-nap__nav" aria-label={t("navLabel")}>
          <Link href="/services">{t("services")}</Link>
          <Link href="/services/ai-search-custom-ai-studio">{t("coreService")}</Link>
          <Link href="/how-we-work">{pages("how")}</Link>
          <Link href="/analysis">{pages("sample")}</Link>
          <Link href="/work">{pages("work")}</Link>
          <Link href="/about">{t("about")}</Link>
          <Link href="/reviews">{t("reviews")}</Link>
          <Link href="/faq">{t("faq")}</Link>
          <Link href="/contact">{t("contact")}</Link>
        </nav>
        <address className="sp-nap__contact">
          <a href={`mailto:${EMAIL}`} data-conversion="email">
            {EMAIL}
          </a>
          <a href={`tel:${PHONE_E164}`} data-conversion="call" dir="ltr">
            {PHONE_DISPLAY}
          </a>
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" data-conversion="whatsapp">
            WhatsApp
          </a>
          <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer" data-conversion="calendly">
            Calendly
          </a>
          <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
          <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer">
            Telegram
          </a>
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
            Instagram
          </a>
        </address>
        <p className="sp-nap__rights">{t("rights")}</p>
      </div>
    </footer>
  );
}
