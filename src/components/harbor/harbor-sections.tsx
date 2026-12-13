"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { AccentText } from "@/components/ui/accent-text";
import { WHATSAPP_URL } from "@/components/ui/whatsapp-cta";
import {
  AnimatedMetric,
  EASE_SILK,
  Reveal,
  SPRING_INDICATOR,
  StaggerGroup,
  StaggerItem,
} from "@/components/ui/motion-primitives";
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
        { num: "01", head: "בודקים לפני שמנחשים.", body: "מוצאים בדיוק אילו עמודים, שאלות וצווארי בקבוק עוצרים אתכם לפני שמוציאים זמן ותקציב." },
        { num: "02", head: "מדייקים איך AI מציג אתכם.", body: "לא משאירים ל-ChatGPT, Perplexity וגוגל לנחש מעמודים ישנים או פרופילים לא מעודכנים." },
        { num: "03", head: "בונים דברים שעולים לאוויר.", body: "המלצות במצגת לא משנות הרבה לבד. עמודים חיים, אוטומציות שעובדות ומעקב אמיתי כן." },
      ]
    : [
        { num: "01", head: "Check before guessing.", body: "Find the exact pages, prompts, and friction points holding you back before spending time or budget." },
        { num: "02", head: "Shape how AI describes you.", body: "Don’t leave ChatGPT, Perplexity, and Google guessing from outdated pages and old listings." },
        { num: "03", head: "Build what actually goes live.", body: "Advice in a slide deck rarely changes much on its own. Updated pages, working automations, and real follow-through do." },
      ];

  const ticker = he
    ? [
        "בודקים את האתר האמיתי",
        "מופיעים בחיפוש AI",
        "מתקנים מה שעוצר לקוחות",
        "שומרים על אישור אנושי",
        "מודדים מה באמת עבד",
      ]
    : [
        "Check the real site",
        "Show up in AI search",
        "Fix what slows buyers down",
        "Keep humans in the loop",
        "Measure what actually worked",
      ];

  return (
    <section className="hb-manifesto" aria-labelledby="hb-manifesto-title">
      <div className="hb-manifesto__aurora" aria-hidden="true" />
      <div className="hb-shell">
        <Reveal className="hb-manifesto__top" y={14} duration={0.62}>
          <p className="hb-manifesto__eyebrow">{tr("How we think", "איך אנחנו חושבים")}</p>
          <span className="hb-manifesto__mark" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element -- tiny static brand mark */}
            <img src="/images/sailtrue-mark.svg" alt="" width={16} height={16} />
            SailTru
          </span>
        </Reveal>

        <Reveal delay={0.07} y={26} duration={0.82}>
          <h2 id="hb-manifesto-title" className="hb-manifesto__title">
            <AccentText
              text={tr("[[Move first,]] while everyone else waits to see.", "[[תזוזו ראשונים,]] בזמן שכולם מחכים לראות מה יקרה.")}
              as="em"
            />
          </h2>
        </Reveal>

        <div className="hb-manifesto__grid">
          <Reveal delay={0.14} y={20} duration={0.74}>
            <p className="hb-manifesto__lede">
              {tr(
                "Most companies leave their site, their search presence, and their follow-ups running on autopilot, hoping things work out. We’d rather look at what is really happening and fix it.",
                "רוב העסקים משאירים את האתר, הנראות בחיפוש והחזרה ללידים על אוטומט, ומקווים שזה יסתדר. אנחנו מעדיפים לבדוק מה באמת קורה ולתקן."
              )}
            </p>
          </Reveal>

          <StaggerGroup as="ol" className="hb-manifesto__pillars" stagger={0.095} delayChildren={0.12}>
            {pillars.map((p) => (
              <StaggerItem key={p.num} as="li">
                <span className="hb-manifesto__num" dir="ltr" aria-hidden="true">
                  {p.num}
                </span>
                <div>
                  <strong>{p.head}</strong>
                  <p>{p.body}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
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
        <Reveal as="header" className="hb-head" y={20} duration={0.74}>
          <p className="hb-eyebrow">{t("eyebrow")}</p>
          <h2 id="hb-sample-title" className="hb-title">
            <AccentText text={t("title")} accentClassName="hb-title__accent" as="span" />
          </h2>
          <p className="hb-lede">{t("intro")}</p>
        </Reveal>

        <Reveal delay={0.08} y={26} scale={0.988} duration={0.82}>
          <SampleReport />
        </Reveal>

        <div className="hb-sample-scope">
          <Reveal y={16} duration={0.66}>
            <h3>{t("scopeTitle")}</h3>
          </Reveal>
          <StaggerGroup as="ul" className="hb-coverage" stagger={0.075} delayChildren={0.04}>
            {coverage.map((item, i) => (
              <StaggerItem key={item.title} as="li">
                <span className="hb-coverage__num" aria-hidden="true" dir="ltr">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h4>{item.title}</h4>
                  <p>{item.body}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>

        <Reveal className="hb-sample-footer" y={16} delay={0.06} duration={0.66}>
          <p className="hb-note">{t("limits")}</p>
          <Link href="/contact" className="hs-btn hs-btn--primary">
            {t("request")} <span aria-hidden="true">↗</span>
          </Link>
        </Reveal>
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
            <motion.div
              className="hb-stage-site__form"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.08, ease: EASE_SILK }}
            >
              <strong>{tr("Scope your office project", "אפיינו את פרויקט המשרד")}</strong>
              <span className="hb-stage-field">{tr("Your name", "שם מלא")}</span>
              <span className="hb-stage-field">{tr("Work email", "מייל בעבודה")}</span>
              <span className="hb-stage-field">{tr("Team size & target move-in", "גודל צוות ולו״ז משוער")}</span>
              <span className="hb-stage-submit">{labels[2]} {he ? "←" : "→"}</span>
            </motion.div>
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
            <motion.div
              className="hb-sync-card"
              initial={{ opacity: 0, x: he ? 10 : -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.38, delay: 0.04, ease: EASE_SILK }}
            >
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
            </motion.div>

            <span className="hb-sync-arrow">{he ? "←" : "→"}</span>

            <motion.div
              className="hb-sync-card is-accent"
              initial={{ opacity: 0, x: he ? -10 : 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.1, ease: EASE_SILK }}
            >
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
            </motion.div>
          </div>

          <motion.div
            className="hb-sync-downstream"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.16, ease: EASE_SILK }}
          >
            <div className="hb-sync-ping">
              <span className="hb-sync-dot" />
              <b>{labels[3]}</b>
              <span>{tr("Calendar slot & Slack alert sent to assigned owner", "זימון ליומן והתראת צוות נשלחו לאחראית המטפלת")}</span>
              <em dir="ltr">+0.2s</em>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  if (index === 2) {
    // 03 Automation: full vertical execution trace + follow-up draft preview
    const traceSteps = [
      {
        status: "is-done",
        node: "✓",
        label: labels[1],
        desc: tr("Captured from /services/office-interiors", "נקלט מתוך /services/office-interiors"),
        time: "00:00s",
      },
      {
        status: "is-done",
        node: "✓",
        label: labels[2],
        desc: tr("Matched commercial territory → Maya K.", "שויך לתחום משרדים ← מאיה כ."),
        time: "+00:12s",
      },
      {
        status: "is-active",
        node: "3",
        label: labels[3],
        desc: tr("If quote unanswered after 48h, send gentle check-in", "אם הצעת המחיר לא נענתה תוך 48 שעות, שלח תזכורת"),
        time: "+48:00h",
      },
    ];

    return (
      <div className="hb-artifact hb-artifact--auto" aria-hidden="true">
        <div className="hb-artifact__chrome">
          <span className="hb-ui-dots"><i /><i /><i /></span>
          <span className="hb-ui-url">{labels[0]}</span>
          <span className="hb-ui-live">{tr("Running", "פעיל")}</span>
        </div>
        <div className="hb-stage-auto">
          <ol className="hb-auto-trace">
            {traceSteps.map((step, idx) => (
              <motion.li
                key={step.time}
                className={step.status}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.36, delay: 0.04 + idx * 0.06, ease: EASE_SILK }}
              >
                <span className="hb-auto-node">{step.node}</span>
                <div className="hb-auto-meta">
                  <b>{step.label}</b>
                  <span>{step.desc}</span>
                </div>
                <em><span dir="ltr">{step.time}</span></em>
              </motion.li>
            ))}
          </ol>

          <motion.div
            className="hb-auto-preview"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2, ease: EASE_SILK }}
          >
            <span className="hb-auto-preview__tag">{tr("Scheduled message preview", "תצוגת ההודעה המתוזמנת")}</span>
            <p>
              “{tr("Hi Daniel, just checking in on the office design proposal we sent Tuesday. Happy to walk through the layout options on a quick 15-minute call.", "היי דניאל, רק בודקת לגבי הצעת עיצוב המשרד ששלחנו בשלישי. אשמח לעבור יחד על אפשרויות הפריסה בשיחה קצרה של 15 דקות.")}”
            </p>
          </motion.div>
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

        <motion.div
          className="hb-ai-brief"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.06, ease: EASE_SILK }}
        >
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
        </motion.div>

        <motion.div
          className="hb-ai-gate"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.14, ease: EASE_SILK }}
        >
          <div className="hb-ai-gate__info">
            <span className="hb-ai-gate__dot" />
            <b>{labels[3]}</b>
            <span>{tr("Waiting for owner sign-off before sending", "ממתין לאישור לפני שליחה")}</span>
          </div>
          <div className="hb-ai-gate__actions">
            <span className="is-primary">{tr("Approve", "אישור")}</span>
            <span>{tr("Edit", "עריכה")}</span>
          </div>
        </motion.div>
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
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (hoverTimer.current) clearTimeout(hoverTimer.current);
    };
  }, []);

  const selectNow = (idx: number) => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    setActive(idx);
  };

  const scheduleHoverSelect = (idx: number) => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setActive(idx), 65);
  };

  const cancelHoverSelect = () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
  };

  return (
    <section id="build-examples" className="hb-sec hb-build" aria-labelledby="hb-build-title">
      <div className="hb-shell">
        <Reveal as="header" className="hb-head hb-build__head" y={20} duration={0.74}>
          <p className="hb-eyebrow">{t("eyebrow")}</p>
          <h2 id="hb-build-title" className="hb-title">
            <AccentText text={t("title")} accentClassName="hb-title__accent" as="span" />
          </h2>
          <p className="hb-lede">{t("intro")}</p>
        </Reveal>

        {/* Open Architectural Split: Left hairline index + Right live product showcase */}
        <div className="hb-build__split">
          <ol className="hb-build__index" onMouseLeave={cancelHoverSelect}>
            {items.map((item, i) => {
              const isActive = active === i;
              return (
                <li key={item.title} className={`hb-build__row${isActive ? " is-active" : ""}`}>
                  {isActive ? (
                    <motion.span
                      layoutId="hb-build-rail"
                      className="hb-build__active-bar"
                      transition={SPRING_INDICATOR}
                      aria-hidden="true"
                    />
                  ) : null}
                  <button
                    type="button"
                    aria-expanded={isActive}
                    onClick={() => selectNow(i)}
                    onMouseEnter={() => scheduleHoverSelect(i)}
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
                    <AnimatePresence initial={false}>
                      {isActive ? (
                        <motion.div
                          key="body"
                          className="hb-build__row-body-clip"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.4, ease: EASE_SILK }}
                        >
                          <div className="hb-build__row-body">
                            <p>{item.body}</p>
                            <p className="hb-build__example">{item.example}</p>
                          </div>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </button>
                  {/* Inline mobile preview directly beneath the active item */}
                  <div className="hb-build__mobile-stage">
                    <AnimatePresence initial={false}>
                      {isActive ? (
                        <motion.div
                          key={`mobile-${i}`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.42, ease: EASE_SILK }}
                        >
                          <div className="hb-build__mobile-stage-inner">
                            <BuildStageArtifact index={i} labels={visuals[i] ?? []} he={he} />
                          </div>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                </li>
              );
            })}
          </ol>

          <Reveal className="hb-build__stage-wrap" delay={0.1} y={24} duration={0.8}>
            <div className="hb-build__stage">
              <div className="hb-build__stage-bar">
                <span className="hb-build__stage-bar-slot">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={active}
                      dir="ltr"
                      initial={{ opacity: 0, y: 7 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -7 }}
                      transition={{ duration: 0.24, ease: EASE_SILK }}
                    >
                      0{active + 1} / 04
                    </motion.span>
                  </AnimatePresence>
                </span>
                <span className="hb-build__stage-bar-slot">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.strong
                      key={active}
                      initial={{ opacity: 0, y: 7 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -7 }}
                      transition={{ duration: 0.26, ease: EASE_SILK }}
                    >
                      {items[active]?.title}
                    </motion.strong>
                  </AnimatePresence>
                </span>
              </div>
              <div className="hb-build__stage-content">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={active}
                    initial={{ opacity: 0, y: 12, scale: 0.988 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.992 }}
                    transition={{ duration: 0.34, ease: EASE_SILK }}
                  >
                    <BuildStageArtifact index={active} labels={visuals[active] ?? []} he={he} />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal className="hb-build__foot" y={16} delay={0.05} duration={0.68}>
          <p className="hb-note">{t("discovery")}</p>
          <Link href="/contact" className="hs-btn hs-btn--primary">
            {t("cta")}
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

export function ProofSection() {
  const t = useTranslations("harbor.proof");
  return (
    <section id="work" className="hb-sec hb-proof" aria-labelledby="hb-proof-title">
      <div className="hb-shell">
        <Reveal className="hb-proof__top" y={14} duration={0.65}>
          <p id="hb-proof-title" className="hb-eyebrow">
            {t("eyebrow")}
          </p>
          <Link href="/reviews" className="hb-proof__link">
            {t("link")} <span aria-hidden="true">↗</span>
          </Link>
        </Reveal>
        <figure className="hb-proof__figure">
          <Reveal className="hb-proof__stat" delay={0.06} y={20} duration={0.76}>
            <AnimatedMetric value={t("metric")} className="hb-proof__metric" />
            <span className="hb-proof__client">{t("client")}</span>
          </Reveal>
          <Reveal delay={0.14} y={22} duration={0.8}>
            <blockquote className="hb-proof__quote">
              <p>“{t("quote")}”</p>
              <figcaption className="hb-proof__cite">— {t("client")}</figcaption>
            </blockquote>
          </Reveal>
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
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="hb-sec hb-faq" aria-labelledby="hb-faq-title">
      <div className="hb-shell hb-faq__grid">
        <Reveal className="hb-faq__intro" y={20} duration={0.74}>
          <p className="hb-eyebrow">{he ? "שאלות נפוצות" : "FAQ"}</p>
          <h2 id="hb-faq-title" className="hb-title">
            {t("title")}
          </h2>
          <p className="hb-faq__sub">
            {he
              ? "תשובות קצרות וישירות על איך הבדיקה, הפיתוח והמעקב שלנו עובדים בפועל."
              : "Straight answers on how our audits, custom builds, and follow-up tracking actually work."}
          </p>
          <Link href="/contact" className="hb-faq__cta">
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
  const tHero = useTranslations("harbor.hero");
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
            <a href="#sample-report" className="hs-btn hb-close__primary">
              {tHero("primary")}
            </a>
            <Link href="/contact" className="hs-btn hb-close__secondary">
              {tHero("secondary")}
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
        <Reveal delay={0.26} y={10} duration={0.62}>
          <p className="hb-close__proof">
            <Link href="/reviews">{t("proof")}</Link>
          </p>
        </Reveal>
      </div>
    </section>
  );
}

export function HarborFooter() {
  const t = useTranslations("harbor.footer");
  return (
    <footer className="hb-footer">
      <Reveal className="hb-shell hb-footer__inner" y={12} duration={0.62}>
        <p className="hb-footer__tag">
          {/* eslint-disable-next-line @next/next/no-img-element -- static brand mark */}
          <img src="/images/sailtrue-mark.svg" alt="" width={16} height={16} className="hb-footer__mark" aria-hidden="true" />
          <strong>SailTru</strong> · {t("tagline")}
        </p>
        <p className="hb-footer__nap">
          <a href={`mailto:${CONTACT_EMAIL}`} data-conversion="email">{CONTACT_EMAIL}</a>
          <span aria-hidden="true"> · </span>
          <a href="tel:+972547634464" data-conversion="call" dir="ltr">+972 54-763-4464</a>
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
              <Link href="/about">{t("about")}</Link>
            </li>
            <li>
              <Link href="/reviews">{t("reviews")}</Link>
            </li>
            <li>
              <Link href="/faq">{t("faq")}</Link>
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
      </Reveal>
    </footer>
  );
}
