"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { AccentText } from "@/components/ui/accent-text";
import { WHATSAPP_URL, CALENDLY_URL, EMAIL as CONTACT_EMAIL } from "@/lib/business";
import {
  EASE_SILK,
  Reveal,
  StaggerGroup,
  StaggerItem,
} from "@/components/ui/motion-primitives";
import { ClientResults } from "@/components/ui/client-results";
import { RevealHeading } from "@/components/ui/reveal-heading";

export { SampleReportSection } from "./sailtru-demo";

export function TeamSection() {
  const t = useTranslations("harbor.team");
  return (
    <section id="work" className="hb-sec hb-team" aria-labelledby="hb-team-title">
      <div className="hb-shell">
        <ClientResults revealTitle />
        <Reveal className="hb-team__top" y={14} duration={0.65}>
          <p className="hb-eyebrow">
            {t("eyebrow")}
          </p>
          <Link href="/about" className="hb-team__link" data-conversion="work">
            {t("link")} <span aria-hidden="true">↗</span>
          </Link>
        </Reveal>
        <div className="hb-team__figure">
          <div>
            <RevealHeading id="hb-team-title" className="hb-title" text={t("title")} />
          </div>
          <Reveal delay={0.08} y={18} duration={0.7}>
            <p className="hb-lede">{t("body")}</p>
            <a href={CALENDLY_URL} className="hb-team__link" data-conversion="calendly" target="_blank" rel="noopener noreferrer">
              {t("cta")} <span aria-hidden="true">↗</span>
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function FaqSection() {
  const t = useTranslations("harbor.faq");
  const locale = useLocale();
  const he = locale === "he";
  const items = t.raw("items") as { q: string; a: string }[];
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="hb-sec hb-faq" aria-labelledby="hb-faq-title">
      <div className="hb-shell hb-faq__grid">
        <Reveal className="hb-faq__intro" y={20} duration={0.74}>
          <p className="hb-eyebrow">{he ? "שאלות נפוצות" : "FAQ"}</p>
          <RevealHeading id="hb-faq-title" className="hb-title" text={t("title")} />
          <Link className="hb-faq__cta" href="/faq">{t("all")} <span aria-hidden="true">↗</span></Link>
          <Link href="/contact" className="hb-faq__cta" data-conversion="contact">
            {he ? "יש שאלה אחרת? דברו איתנו" : "Have another question? Talk to us"}{" "}
            <span aria-hidden="true">↗</span>
          </Link>
        </Reveal>

        <StaggerGroup className="hb-faq__list" stagger={0.065} delayChildren={0.05}>
          {items.map((item, i) => {
            const isOpen = openIndex === i;
            const panelId = `hb-faq-panel-${i}`;
            const triggerId = `hb-faq-trigger-${i}`;
            return (
              <StaggerItem
                key={item.q}
                className={`hb-faq__item${isOpen ? " is-open" : ""}`}
              >
                <button
                  id={triggerId}
                  type="button"
                  className="hb-faq__trigger"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                >
                  <span>{item.q}</span>
                  <span className="hb-faq__icon" aria-hidden="true" />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen ? (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={triggerId}
                      className="hb-faq__panel"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.38, ease: EASE_SILK }}
                    >
                      <p>{item.a}</p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </div>
    </section>
  );
}

export function ClosingSection() {
  const t = useTranslations("harbor.closing");
  return (
    <section id="contact" className="hb-sec hb-close" aria-labelledby="hb-close-title">
      <div className="hb-close__aurora" aria-hidden="true" />
      <div className="hb-shell hb-close__inner">
        <Reveal y={24} duration={0.8}>
          <h2 id="hb-close-title" className="hb-title">
            <AccentText text={t("title")} as="em" />
          </h2>
        </Reveal>
        <Reveal delay={0.08} y={18} duration={0.74}>
          <p className="hb-lede">{t("body")}</p>
        </Reveal>
        <Reveal delay={0.14} y={16} duration={0.7}>
          <div className="hs-actions">
            <Link href="/contact" data-conversion="review" className="hs-btn hb-close__primary">
              {t("review")}
            </Link>
            <Link href="/contact?intent=project" data-conversion="project" className="hs-btn hb-close__secondary">
              {t("project")}
            </Link>
          </div>
        </Reveal>
        <Reveal delay={0.2} y={12} duration={0.66}>
          <div className="hb-close__direct">
            <span>{t("direct")}</span>
            <a href={`mailto:${CONTACT_EMAIL}`} dir="ltr" data-conversion="email">
              {CONTACT_EMAIL}
            </a>
            <span className="hb-close__sep" aria-hidden="true">·</span>
            <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer" data-conversion="calendly">
              {t("calendly")} ↗
            </a>
            <span className="hb-close__sep" aria-hidden="true">·</span>
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" data-conversion="whatsapp">
              {t("whatsapp")} ↗
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function HarborFooter() {
  const t = useTranslations("harbor.footer");
  const nav = useTranslations("nap");
  return (
    <footer className="hb-footer">
      <Reveal className="hb-shell hb-footer__inner" y={12} duration={0.62}>
        <p className="hb-footer__tag">
          {/* eslint-disable-next-line @next/next/no-img-element -- static brand mark */}
          <img src="/images/sailtrue-mark.svg" alt="" width={16} height={16} className="hb-footer__mark" aria-hidden="true" />
          <strong>Sailtru</strong> · {t("tagline")}
        </p>
        <p className="hb-footer__nap">
          <a href={`mailto:${CONTACT_EMAIL}`} data-conversion="email">{CONTACT_EMAIL}</a>
          <span aria-hidden="true"> · </span>
          <a href="tel:+972547634464" data-conversion="call" dir="ltr">+972 54-763-4464</a>
        </p>
        <nav aria-label={nav("navLabel")}>
          <ul>
            <li>
              <Link href="/services">{t("services")}</Link>
            </li>
            <li>
              <Link href="/how-we-work">{t("how")}</Link>
            </li>
            <li>
              <Link href="/about">{t("about")}</Link>
            </li>
            <li>
              <Link href="/analysis" data-conversion="sample">{t("sample")}</Link>
            </li>
            <li>
              <Link href="/faq">{t("faq")}</Link>
            </li>
            <li>
              <Link href="/work">{t("work")}</Link>
            </li>
            <li><Link href="/reviews">{t("reviews")}</Link></li>
            <li>
              <Link href="/contact">{t("contact")}</Link>
            </li>
          </ul>
        </nav>
        <p className="hb-footer__rights">{t("rights")}</p>
      </Reveal>
    </footer>
  );
}
