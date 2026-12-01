"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { WHATSAPP_URL } from "@/components/ui/whatsapp-cta";
import { SampleReport } from "./artifacts";

const CALENDLY_URL = "https://calendly.com/sailtrue";
const CONTACT_EMAIL = "team@sailtru.com";

type Titled = { title: string; body: string };

export function SampleReportSection() {
  const t = useTranslations("harbor.sample");
  const coverage = t.raw("coverage") as Titled[];
  return (
    <section id="sample-report" className="hb-sec hb-sample" aria-labelledby="hb-sample-title">
      <div className="hb-shell">
        <header className="hb-head">
          <p className="hb-eyebrow">{t("eyebrow")}</p>
          <h2 id="hb-sample-title" className="hb-title">
            {t("title")} <span className="hb-title__accent">{t("titleAccent")}</span>
          </h2>
          <p className="hb-lede">{t("intro")}</p>
        </header>
        <SampleReport />
        <div className="hb-sample-scope">
          <h3>{t("scopeTitle")}</h3>
          <ul className="hb-coverage">
            {coverage.map((item, i) => (
              <li key={item.title}>
                <span className="hb-coverage__num" aria-hidden="true" dir="ltr">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h4>{item.title}</h4>
                  <p>{item.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="hb-sample-footer">
          <p className="hb-note">{t("limits")}</p>
          <Link href="/contact" className="hs-btn hs-btn--primary">
            {t("request")} <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

/** Realistic mini-UI previews for each of the four "What we build" cards. */
function BuildPreview({ index, labels, he }: { index: number; labels: string[]; he: boolean }) {
  const tr = (en: string, iw: string) => (he ? iw : en);

  if (index === 0) {
    // Websites & pages: realistic service page with embedded cobalt enquiry card
    return (
      <div className="hb-ui-window" aria-hidden="true">
        <div className="hb-ui-bar">
          <span className="hb-ui-dots"><i /><i /><i /></span>
          <span className="hb-ui-url" dir="ltr">examplestudio.com/services</span>
        </div>
        <div className="hb-ui-site">
          <div className="hb-ui-site__copy">
            <span className="hb-ui-kicker">{labels[0]}</span>
            <strong>{labels[1]}</strong>
            <div className="hb-ui-bars"><i /><i className="short" /></div>
          </div>
          <div className="hb-ui-site__cta-box">
            <span>{tr("Project enquiry", "פנייה לפרויקט")}</span>
            <div className="hb-ui-input" />
            <div className="hb-ui-btn">{labels[2]} {he ? "←" : "→"}</div>
          </div>
        </div>
      </div>
    );
  }

  if (index === 1) {
    // Software & integrations: connected dot-grid integration with real HubSpot mark
    return (
      <div className="hb-ui-window" aria-hidden="true">
        <div className="hb-ui-bar">
          <span className="hb-ui-dots"><i /><i /><i /></span>
          <span className="hb-ui-url">{labels[0]}</span>
          <span className="hb-ui-live">{tr("Synced", "מסונכרן")}</span>
        </div>
        <div className="hb-ui-canvas">
          <div className="hb-ui-node">
            <span className="hb-ui-icon">
              <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="2.2" y="3" width="11.6" height="10" rx="2" />
                <path d="M2.2 6h11.6" />
              </svg>
            </span>
            <b>{labels[1]}</b>
          </div>
          <span className="hb-ui-arrow">{he ? "←" : "→"}</span>
          <div className="hb-ui-node is-accent">
            <span className="hb-ui-icon">
              {/* eslint-disable-next-line @next/next/no-img-element -- tiny static brand mark */}
              <img src="/images/brands/hubspot-color.svg" alt="" width={15} height={15} />
            </span>
            <b>{labels[2]}</b>
          </div>
          <span className="hb-ui-arrow">{he ? "←" : "→"}</span>
          <div className="hb-ui-node">
            <span className="hb-ui-icon">
              <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="8" cy="5.5" r="2.4" />
                <path d="M3.2 13c.6-2.5 2.4-3.8 4.8-3.8s4.2 1.3 4.8 3.8" strokeLinecap="round" />
              </svg>
            </span>
            <b>{labels[3]}</b>
          </div>
        </div>
      </div>
    );
  }

  if (index === 2) {
    // Automation: structured trigger → route → follow-up timeline
    return (
      <div className="hb-ui-window" aria-hidden="true">
        <div className="hb-ui-bar">
          <span className="hb-ui-dots"><i /><i /><i /></span>
          <span className="hb-ui-url">{labels[0]}</span>
          <span className="hb-ui-live">{tr("Active", "פעיל")}</span>
        </div>
        <div className="hb-ui-auto">
          <div className="hb-ui-rule is-done">
            <span className="hb-ui-step-dot">✓</span>
            <b>{labels[1]}</b>
            <em><span dir="ltr">0s</span></em>
          </div>
          <div className="hb-ui-rule is-active">
            <span className="hb-ui-step-dot">2</span>
            <b>{labels[2]}</b>
            <em><span dir="ltr">+12s</span></em>
          </div>
          <div className="hb-ui-rule">
            <span className="hb-ui-step-dot">3</span>
            <b>{labels[3]}</b>
            <em><span dir="ltr">+48h</span></em>
          </div>
        </div>
      </div>
    );
  }

  // Bespoke AI systems: knowledge → AI agent → human approval gate
  return (
    <div className="hb-ui-window" aria-hidden="true">
      <div className="hb-ui-bar">
        <span className="hb-ui-dots"><i /><i /><i /></span>
        <span className="hb-ui-url">{labels[0]}</span>
        <span className="hb-ui-live">{tr("Supervised", "מפוקח")}</span>
      </div>
      <div className="hb-ui-canvas hb-ui-canvas--ai">
        <div className="hb-ui-node">
          <span className="hb-ui-icon">
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M3.5 2.5h6l3 3v8h-9v-11Z" strokeLinejoin="round" />
              <path d="M5.5 8.2h5M5.5 10.8h3.5" strokeLinecap="round" />
            </svg>
          </span>
          <b>{labels[1]}</b>
        </div>
        <span className="hb-ui-arrow">{he ? "←" : "→"}</span>
        <div className="hb-ui-node is-accent">
          <span className="hb-ui-icon">
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none">
              <path d="M8 1.8 9.6 6.4 14.2 8 9.6 9.6 8 14.2 6.4 9.6 1.8 8 6.4 6.4 8 1.8Z" fill="currentColor" />
            </svg>
          </span>
          <b>{labels[2]}</b>
        </div>
        <span className="hb-ui-arrow">{he ? "←" : "→"}</span>
        <div className="hb-ui-node is-ok">
          <span className="hb-ui-icon">
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3.5 8.5 6.5 11.5 12.5 4.8" />
            </svg>
          </span>
          <b>{labels[3]}</b>
        </div>
      </div>
    </div>
  );
}

export function BuildSection() {
  const he = useLocale() === "he";
  const t = useTranslations("harbor.build");
  const items = t.raw("items") as (Titled & { example: string })[];
  const visuals = t.raw("visuals") as string[][];
  return (
    <section id="build-examples" className="hb-sec hb-build" aria-labelledby="hb-build-title">
      <div className="hb-shell">
        <header className="hb-head">
          <p className="hb-eyebrow">{t("eyebrow")}</p>
          <h2 id="hb-build-title" className="hb-title">
            {t("title")} <span className="hb-title__accent">{t("titleAccent")}</span>
          </h2>
          <p className="hb-lede">{t("intro")}</p>
        </header>
        <ul className="hb-build__list">
          {items.map((item, i) => (
            <li key={item.title} className="hb-build__item">
              <div className={`hb-build__visual hb-build__visual--${i}`}>
                <BuildPreview index={i} labels={visuals[i]} he={he} />
              </div>
              <div className="hb-build__content">
                <span className="hb-build__num" aria-hidden="true" dir="ltr">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
                <p className="hb-build__example">{item.example}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="hb-build__foot">
          <p className="hb-note">{t("discovery")}</p>
          <Link href="/contact" className="hs-btn hs-btn--primary">
            {t("cta")}
          </Link>
        </div>
      </div>
    </section>
  );
}

export function ProofSection() {
  const t = useTranslations("harbor.proof");
  return (
    <section id="work" className="hb-sec hb-proof" aria-labelledby="hb-proof-title">
      <div className="hb-shell hb-proof__inner">
        <div className="hb-proof__top">
          <p className="hb-eyebrow" id="hb-proof-title">
            {t("eyebrow")}
          </p>
          <Link href="/work" className="hb-proof__link">
            {t("link")} <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <figure className="hb-proof__figure">
          <div className="hb-proof__stat">
            <p className="hb-proof__metric" dir="ltr">
              {t("metric")}
            </p>
            <span className="hb-proof__client">{t("client")}</span>
          </div>
          <div className="hb-proof__quote-wrap">
            <blockquote className="hb-proof__quote">
              <p>“{t("quote")}”</p>
            </blockquote>
            <figcaption className="hb-proof__cite">— {t("client")}</figcaption>
          </div>
        </figure>
      </div>
    </section>
  );
}

export function FaqSection() {
  const he = useLocale() === "he";
  const t = useTranslations("harbor.faq");
  const items = t.raw("items") as { q: string; a: string }[];
  return (
    <section id="faq" className="hb-sec hb-faq" aria-labelledby="hb-faq-title">
      <div className="hb-shell hb-faq__grid">
        <div className="hb-faq__intro">
          <p className="hb-eyebrow">{he ? "שאלות נפוצות" : "FAQ"}</p>
          <h2 id="hb-faq-title" className="hb-title">
            {t("title")}
          </h2>
          <p className="hb-faq__sub">
            {he
              ? "תשובות קצרות וישירות על איך האבחון, הפיתוח והמדידה עובדים בפועל."
              : "Straight answers on how the analysis, delivery, and measurement work in practice."}
          </p>
          <Link href="/contact" className="hb-faq__cta">
            {he ? "יש שאלה אחרת? דברו איתנו ↗" : "Have another question? Talk to us ↗"}
          </Link>
        </div>
        <div className="hb-faq__list">
          {items.map((item) => (
            <details key={item.q} className="hb-faq__item">
              <summary>
                <span>{item.q}</span>
                <span className="hb-faq__icon" aria-hidden="true" />
              </summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ClosingSection() {
  const t = useTranslations("harbor.closing");
  const tHero = useTranslations("harbor.hero");
  return (
    <section id="contact" className="hb-sec hb-close" aria-labelledby="hb-close-title">
      <div className="hb-shell hb-close__inner">
        <h2 id="hb-close-title" className="hb-title">
          {t("title")}
        </h2>
        <p className="hb-lede">{t("body")}</p>
        <div className="hs-actions hs-actions--center">
          <a href="#sample-report" className="hs-btn hb-close__primary">
            {tHero("primary")}
          </a>
          <Link href="/contact" className="hs-btn hb-close__secondary">
            {tHero("secondary")}
          </Link>
        </div>
        <div className="hb-close__direct">
          <span>{t("direct")}</span>
          <a href={`mailto:${CONTACT_EMAIL}`} dir="ltr">
            {CONTACT_EMAIL}
          </a>
          <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer">
            {t("calendly")} ↗
          </a>
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
            {t("whatsapp")} ↗
          </a>
        </div>
      </div>
    </section>
  );
}

export function HarborFooter() {
  const t = useTranslations("harbor.footer");
  return (
    <footer className="hb-footer">
      <div className="hb-shell hb-footer__inner">
        <p className="hb-footer__tag">
          {/* eslint-disable-next-line @next/next/no-img-element -- static brand mark */}
          <img src="/images/sailtrue-mark.svg" alt="" width={20} height={20} className="hb-footer__mark" aria-hidden="true" />
          <strong>SailTru</strong>
          <span aria-hidden="true">·</span>
          <span>{t("tagline")}</span>
        </p>
        <ul>
          <li>
            <Link href="/services">{t("services")}</Link>
          </li>
          <li>
            <Link href="/how-we-work">{t("how")}</Link>
          </li>
          <li>
            <Link href="/work">{t("work")}</Link>
          </li>
          <li>
            <Link href="/contact">{t("contact")}</Link>
          </li>
        </ul>
        <p className="hb-footer__rights">{t("rights")}</p>
      </div>
    </footer>
  );
}
