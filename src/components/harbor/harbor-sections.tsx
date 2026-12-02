"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { WHATSAPP_URL } from "@/components/ui/whatsapp-cta";
import { SampleReport } from "./artifacts";

const CALENDLY_URL = "https://calendly.com/sailtrue";
const CONTACT_EMAIL = "team@sailtru.com";

type Titled = { title: string; body: string };

export function ManifestoBand() {
  const locale = useLocale();
  const he = locale === "he";
  const tr = (en: string, iw: string) => (he ? iw : en);

  const pillars = he
    ? [
        { num: "01", head: "די לנחש מה שבור.", body: "מאתרים את פערי הציטוטים ודליפות ההמרה ומתקנים אותם לפני שהמתחרים זזים." },
        { num: "02", head: "קחו בעלות על ה-AEO שלכם.", body: "אל תיתנו לעמודים מיושנים להכתיב איך ChatGPT, Perplexity ו-Google מדרגים אתכם." },
        { num: "03", head: "בונים, לא נתקעים במצגות.", body: "דוח סטטי לא מזיז מחט — עמודים חדים, צוותי סוכנים ומערכות AI חיות כן." },
      ]
    : [
        { num: "01", head: "Stop guessing what’s broken.", body: "Pinpoint the exact citation gaps and conversion leaks—and fix them before rivals react." },
        { num: "02", head: "Own how Answer Engines rank you.", body: "Don’t let outdated pages decide whether ChatGPT, Perplexity, and Google cite you." },
        { num: "03", head: "Ship, don’t stall.", body: "A static slide deck changes nothing—shipped pages, agent workflows, and live systems compound." },
      ];

  const ticker = he
    ? [
        "תהיו אקטיביים",
        "לנצח במנועי התשובות",
        "אל תחכו לרוח",
        "הופכים AEO למערכות שעובדות",
        "שולטים בנראות ב־AI",
      ]
    : [
        "Be active",
        "Win Answer Engines",
        "Stop waiting for the wind",
        "Turn AEO insights into shipped systems",
        "Own your AI Visibility",
      ];

  return (
    <section className="hb-manifesto" aria-labelledby="hb-manifesto-title">
      <div className="hb-shell">
        <div className="hb-manifesto__top">
          <p className="hb-manifesto__eyebrow">{tr("The SailTru mindset", "הגישה של SailTru")}</p>
          <span className="hb-manifesto__mark" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element -- tiny static brand mark */}
            <img src="/images/sailtrue-mark.svg" alt="" width={16} height={16} />
            SailTru
          </span>
        </div>

        <h2 id="hb-manifesto-title" className="hb-manifesto__title">
          {tr("Be active, and leave", "תהיו אקטיביים, ותשאירו")}{" "}
          <em>{tr("the passives behind.", "את הפסיביים מאחור.")}</em>
        </h2>

        <div className="hb-manifesto__grid">
          <p className="hb-manifesto__lede">
            {tr(
              "Most companies sit dead in the water—hoping their site converts, hoping Answer Engines cite them, hoping inbound leads get followed up. Waiting isn’t a strategy.",
              "רוב העסקים עומדים במקום — מקווים שהאתר ימיר, מקווים שמנועי התשובות יצטטו אותם, מקווים שהצוות יספיק לחזור ללידים. לחכות זו לא אסטרטגיה."
            )}
          </p>

          <ol className="hb-manifesto__pillars">
            {pillars.map((p) => (
              <li key={p.num}>
                <span className="hb-manifesto__num" dir="ltr" aria-hidden="true">
                  {p.num}
                </span>
                <div>
                  <strong>{p.head}</strong>
                  <p>{p.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="hb-ticker" aria-hidden="true">
        <div className="hb-ticker__track">
          {[0, 1].map((dup) => (
            <div key={dup} className="hb-ticker__group">
              {ticker.map((line) => (
                <span key={`${dup}-${line}`} className="hb-ticker__item" dir={he ? "rtl" : "ltr"}>
                  {line}
                  <i />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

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

/** Full-scale interactive product showcase for each of the four "What we build" disciplines. */
function BuildStageArtifact({ index, labels, he }: { index: number; labels: string[]; he: boolean }) {
  const tr = (en: string, iw: string) => (he ? iw : en);

  if (index === 0) {
    // 01 Websites & pages: full-size photorealistic studio page with embedded cobalt enquiry card
    return (
      <div className="hb-artifact hb-artifact--site" aria-hidden="true">
        <div className="hb-artifact__chrome">
          <span className="hb-ui-dots"><i /><i /><i /></span>
          <span className="hb-ui-url" dir="ltr">examplestudio.com/services/office-interiors</span>
          <span className="hb-ui-live">{tr("Live", "באוויר")}</span>
        </div>
        <div className="hb-stage-site">
          <div className="hb-stage-site__nav">
            <span className="hb-stage-site__brand">
              <b>ES</b> Example Studio
            </span>
            <span className="hb-stage-site__links">
              <span>{tr("Work", "עבודות")}</span>
              <span className="is-on">{labels[1]}</span>
              <span>{tr("Journal", "מגזין")}</span>
            </span>
          </div>
          <div className="hb-stage-site__hero">
            {/* eslint-disable-next-line @next/next/no-img-element -- static optimized architectural photo */}
            <img src="/images/example-studio-office.jpg" alt="" width={640} height={357} loading="lazy" />
            <div className="hb-stage-site__hero-scrim" />
            <span>{tr("WORKPLACE ARCHITECTURE", "אדריכלות ועיצוב משרדים")}</span>
          </div>
          <div className="hb-stage-site__body">
            <div className="hb-stage-site__copy">
              <span className="hb-stage-kicker">{labels[0]}</span>
              <h4>{tr("Office interiors built around how teams work.", "עיצוב משרדים סביב הדרך שבה הצוות עובד.")}</h4>
              <p>{tr("From spatial planning and acoustics to custom millwork and handover.", "מתכנון חללים ואקוסטיקה ועד נגרות מותאמת ומסירה מלאה.")}</p>
              <div className="hb-stage-metrics">
                <span><b dir="ltr">120–1,400 m²</b> {tr("Project scale", "היקף פרויקטים")}</span>
                <span><b>3 {tr("stages", "שלבים")}</b> {tr("Clear handover", "תהליך ברור")}</span>
              </div>
            </div>
            <div className="hb-stage-site__form">
              <strong>{tr("Scope your office project", "אפיינו את פרויקט המשרד")}</strong>
              <span className="hb-stage-field">{tr("Your name", "שם מלא")}</span>
              <span className="hb-stage-field">{tr("Work email", "מייל בעבודה")}</span>
              <span className="hb-stage-field">{tr("Team size & target move-in", "גודל צוות ולו״ז משוער")}</span>
              <span className="hb-stage-submit">{labels[2]} {he ? "←" : "→"}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (index === 1) {
    // 02 Software & integrations: real data sync architecture from Website -> HubSpot CRM -> Team
    return (
      <div className="hb-artifact hb-artifact--sync" aria-hidden="true">
        <div className="hb-artifact__chrome">
          <span className="hb-ui-dots"><i /><i /><i /></span>
          <span className="hb-ui-url">{labels[0]}</span>
          <span className="hb-ui-live">{tr("Synced · 140ms", "מסונכרן · 140ms")}</span>
        </div>
        <div className="hb-stage-sync">
          <div className="hb-sync-row">
            <div className="hb-sync-card">
              <span className="hb-sync-head">
                <span className="hb-sync-icon">
                  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <rect x="2.2" y="3" width="11.6" height="10" rx="2" />
                    <path d="M2.2 6h11.6" />
                  </svg>
                </span>
                <b>{labels[1]}</b>
              </span>
              <div className="hb-sync-payload" dir="ltr">
                <span>event: <b>lead.qualified</b></span>
                <span>company: <b>Northwind Logistics</b></span>
                <span>scope: <b>Office HQ · 120 staff</b></span>
              </div>
            </div>

            <span className="hb-sync-arrow">{he ? "←" : "→"}</span>

            <div className="hb-sync-card is-accent">
              <span className="hb-sync-head">
                <span className="hb-sync-icon">
                  {/* eslint-disable-next-line @next/next/no-img-element -- tiny static brand mark */}
                  <img src="/images/brands/hubspot-color.svg" alt="" width={15} height={15} />
                </span>
                <b>HubSpot {labels[2]}</b>
              </span>
              <div className="hb-sync-deal">
                <span className="hb-sync-deal__id" dir="ltr">DEAL #4821</span>
                <strong>Northwind Logistics — HQ</strong>
                <span>{tr("Owner: Maya K. · Stage: Qualified", "אחראית: מאיה כ. · שלב: פנייה מתאימה")}</span>
              </div>
            </div>
          </div>

          <div className="hb-sync-downstream">
            <div className="hb-sync-ping">
              <span className="hb-sync-dot" />
              <b>{labels[3]}</b>
              <span>{tr("Calendar slot & Slack alert sent to assigned owner", "זימון ליומן והתראת צוות נשלחו לאחראית המטפלת")}</span>
              <em dir="ltr">+0.2s</em>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (index === 2) {
    // 03 Automation: full vertical execution trace + follow-up draft preview
    return (
      <div className="hb-artifact hb-artifact--auto" aria-hidden="true">
        <div className="hb-artifact__chrome">
          <span className="hb-ui-dots"><i /><i /><i /></span>
          <span className="hb-ui-url">{labels[0]}</span>
          <span className="hb-ui-live">{tr("Running", "פעיל")}</span>
        </div>
        <div className="hb-stage-auto">
          <ol className="hb-auto-trace">
            <li className="is-done">
              <span className="hb-auto-node">✓</span>
              <div className="hb-auto-meta">
                <b>{labels[1]}</b>
                <span>{tr("Captured from /services/office-interiors", "נקלט מתוך /services/office-interiors")}</span>
              </div>
              <em><span dir="ltr">00:00s</span></em>
            </li>
            <li className="is-done">
              <span className="hb-auto-node">✓</span>
              <div className="hb-auto-meta">
                <b>{labels[2]}</b>
                <span>{tr("Matched commercial territory → Maya K.", "שויך לתחום משרדים ← מאיה כ.")}</span>
              </div>
              <em><span dir="ltr">+00:12s</span></em>
            </li>
            <li className="is-active">
              <span className="hb-auto-node">3</span>
              <div className="hb-auto-meta">
                <b>{labels[3]}</b>
                <span>{tr("If quote unanswered after 48h, send gentle check-in", "אם הצעת המחיר לא נענתה תוך 48 שעות, שלח תזכורת")}</span>
              </div>
              <em><span dir="ltr">+48:00h</span></em>
            </li>
          </ol>

          <div className="hb-auto-preview">
            <span className="hb-auto-preview__tag">{tr("Scheduled message preview", "תצוגת ההודעה המתוזמנת")}</span>
            <p>
              “{tr("Hi Daniel — checking in on the office design proposal we sent Tuesday. Happy to walk through the layout options on a quick 15-minute call.", "היי דניאל — רק בודקת לגבי הצעת עיצוב המשרד ששלחנו בשלישי. אשמח לעבור יחד על אפשרויות הפריסה בשיחה קצרה של 15 דקות.")}”
            </p>
          </div>
        </div>
      </div>
    );
  }

  // 04 Bespoke AI systems: Knowledge -> Research Agent -> Structured Brief -> Human Approval Gate
  return (
    <div className="hb-artifact hb-artifact--ai" aria-hidden="true">
      <div className="hb-artifact__chrome">
        <span className="hb-ui-dots"><i /><i /><i /></span>
        <span className="hb-ui-url">{labels[0]}</span>
        <span className="hb-ui-live">{tr("Human-in-the-loop", "בקרה אנושית")}</span>
      </div>
      <div className="hb-stage-ai">
        <div className="hb-ai-sources">
          <span>{labels[1]}:</span>
          <em dir="ltr">Pricing_2026.pdf</em>
          <em dir="ltr">Office_Projects.md</em>
          <em dir="ltr">northwind.io</em>
        </div>

        <div className="hb-ai-brief">
          <div className="hb-ai-brief__head">
            <span className="hb-ai-sparkle">✦</span>
            <b>{labels[2]} · {tr("Pre-call brief drafted", "תדריך לפני שיחה נוצר")}</b>
          </div>
          <dl className="hb-ai-brief__grid">
            <div>
              <dt>{tr("Company", "חברה")}</dt>
              <dd>Northwind Logistics (120 {tr("staff", "עובדים")})</dd>
            </div>
            <div>
              <dt>{tr("Signal", "איתות")}</dt>
              <dd>{tr("Expanding to second office this quarter", "מתרחבים למשרד שני ברבעון הקרוב")}</dd>
            </div>
            <div>
              <dt>{tr("Relevant proof", "דוגמאות רלוונטיות")}</dt>
              <dd>{tr("2 similar 600 m² workspace fit-outs attached", "צורפו 2 פרויקטי משרדים דומים בהיקף 600 מ״ר")}</dd>
            </div>
          </dl>
        </div>

        <div className="hb-ai-gate">
          <div className="hb-ai-gate__info">
            <span className="hb-ai-gate__dot" />
            <b>{labels[3]}</b>
            <span>{tr("Waiting for owner sign-off before sending", "ממתין לאישור לפני שליחה")}</span>
          </div>
          <div className="hb-ai-gate__actions">
            <span className="is-primary">{tr("Approve", "אישור")}</span>
            <span>{tr("Edit", "עריכה")}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function BuildSection() {
  const t = useTranslations("harbor.build");
  const locale = useLocale();
  const he = locale === "he";
  const items = t.raw("items") as (Titled & { example: string })[];
  const visuals = t.raw("visuals") as string[][];
  const [active, setActive] = useState(0);

  return (
    <section id="build-examples" className="hb-sec hb-build" aria-labelledby="hb-build-title">
      <div className="hb-shell">
        <header className="hb-head hb-build__head">
          <p className="hb-eyebrow">{t("eyebrow")}</p>
          <h2 id="hb-build-title" className="hb-title">
            {t("title")} <span className="hb-title__accent">{t("titleAccent")}</span>
          </h2>
          <p className="hb-lede">{t("intro")}</p>
        </header>

        {/* Open Architectural Split: Left hairline index + Right live product showcase */}
        <div className="hb-build__split">
          <ol className="hb-build__index">
            {items.map((item, i) => {
              const isActive = active === i;
              return (
                <li key={item.title} className={`hb-build__row${isActive ? " is-active" : ""}`}>
                  <button
                    type="button"
                    aria-expanded={isActive}
                    onClick={() => setActive(i)}
                    onMouseEnter={() => setActive(i)}
                  >
                    <span className="hb-build__row-top">
                      <span className="hb-build__num" aria-hidden="true" dir="ltr">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <h3>{item.title}</h3>
                      <span className="hb-build__row-arrow" aria-hidden="true">
                        {he ? "←" : "→"}
                      </span>
                    </span>
                    <div className="hb-build__row-body">
                      <p>{item.body}</p>
                      <p className="hb-build__example">{item.example}</p>
                    </div>
                  </button>
                  {/* Inline mobile preview directly beneath the active item */}
                  <div className="hb-build__mobile-stage">
                    <BuildStageArtifact index={i} labels={visuals[i] ?? []} he={he} />
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="hb-build__stage-wrap">
            <div className="hb-build__stage">
              <div className="hb-build__stage-bar">
                <span dir="ltr">0{active + 1} / 04</span>
                <strong>{items[active]?.title}</strong>
              </div>
              <BuildStageArtifact index={active} labels={visuals[active] ?? []} he={he} />
            </div>
          </div>
        </div>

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
      <div className="hb-shell">
        <div className="hb-proof__top">
          <p id="hb-proof-title" className="hb-eyebrow">
            {t("eyebrow")}
          </p>
          <Link href="/work" className="hb-proof__link">
            {t("link")} <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <figure className="hb-proof__figure">
          <div className="hb-proof__stat">
            <p className="hb-proof__metric">{t("metric")}</p>
            <span className="hb-proof__client">{t("client")}</span>
          </div>
          <blockquote className="hb-proof__quote">
            <p>“{t("quote")}”</p>
            <figcaption className="hb-proof__cite">— {t("client")}</figcaption>
          </blockquote>
        </figure>
      </div>
    </section>
  );
}

export function FaqSection() {
  const t = useTranslations("harbor.faq");
  const locale = useLocale();
  const he = locale === "he";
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
              ? "תשובות קצרות וישירות על איך ביקורת ה-AEO, בניית המערכות ומדידת האימפקט עובדות בפועל."
              : "Straight answers on how our AEO audits, custom AI delivery, and impact tracking work in practice."}
          </p>
          <Link href="/contact" className="hb-faq__cta">
            {he ? "יש שאלה אחרת? דברו איתנו ↗" : "Have another question? Talk to us ↗"}
          </Link>
        </div>

        <div className="hb-faq__list">
          {items.map((item, i) => (
            <details key={item.q} className="hb-faq__item" open={i === 0 ? true : undefined}>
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
        <div className="hs-actions">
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
          <span className="hb-close__sep" aria-hidden="true">·</span>
          <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer">
            {t("calendly")} ↗
          </a>
          <span className="hb-close__sep" aria-hidden="true">·</span>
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
          <img src="/images/sailtrue-mark.svg" alt="" width={16} height={16} className="hb-footer__mark" aria-hidden="true" />
          <strong>SailTru</strong> · {t("tagline")}
        </p>
        <nav aria-label="Footer">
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
        </nav>
        <p className="hb-footer__rights">{t("rights")}</p>
      </div>
    </footer>
  );
}
