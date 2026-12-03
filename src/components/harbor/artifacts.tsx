"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { useState, type CSSProperties, type ReactNode } from "react";
import { AccentText } from "@/components/ui/accent-text";
import { EASE_SILK, SPRING_INDICATOR } from "@/components/ui/motion-primitives";
import { Providers, type ProviderId } from "./providers";

/**
 * Demonstration cards: the one visual each line of the story acts out.
 *
 * Each card takes the line (`sub`) its step has reached. Everything a later
 * line adds already has its space reserved, so a card never changes size or
 * jumps while it is read; content only fades, highlights or expands into
 * room that was there from the start. `inline` renders the settled, complete
 * state for phones, reduced motion and the WebGL fallback's stacked layout.
 */

type DemoProps = { sub: number; inline?: boolean };

type Finding = {
  id: string;
  area: string;
  title: string;
  observed: string;
  evidence: string;
  why: string;
  action: string;
  uncertainty: string;
};
type FlowStep = { label: string; out: string };

function Badge() {
  const t = useTranslations("harbor.story");
  return <span className="hx-badge">{t("badge")}</span>;
}

function Card({ className, children, inline, sub }: { className: string; children: ReactNode; inline?: boolean; sub: number }) {
  return (
    <div className={`hx-card ${className}${inline ? " hx-card--inline" : ""}`} data-sub={sub}>
      {children}
    </div>
  );
}

function Check() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden className="hx-check">
      <path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden className="hx-lock-svg">
      <rect x="3" y="7" width="10" height="7" rx="1.8" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M5.2 7V5a2.8 2.8 0 0 1 5.6 0v2" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function TargetIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden className="hx-target-svg">
      <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="8" cy="8" r="2.6" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="8" cy="8" r="0.9" fill="currentColor" />
    </svg>
  );
}

/** Photorealistic architectural interior hero for Example Studio's observed service page. */
function OfficeHeroPhoto({ he }: { he: boolean }) {
  return (
    <div className="hx-office-visual" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- static optimized architectural photo */}
      <img
        src="/images/example-studio-office.jpg"
        alt=""
        width={960}
        height={536}
        className="hx-office-photo"
        loading="lazy"
      />
      <div className="hx-office-scrim" />
      <div className="hx-office-caption">
        <span>{he ? "שירותים / משרדים" : "SERVICES / WORKPLACE"}</span>
        <span>{he ? "תכנון מלא" : "COPENHAGEN · TEL AVIV"}</span>
      </div>
    </div>
  );
}

/** A platform mark on the shared neutral badge. */
export function ProviderMark({ id, size = 22 }: { id: ProviderId; size?: number }) {
  return (
    <span className="hx-provider" style={{ "--size": `${size}px` } as CSSProperties} aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element -- tiny static SVG mark, no optimisation needed */}
      <img src={Providers.logo(id)} alt="" width={size} height={size} />
    </span>
  );
}

/** A finding's stable identifier and wording, the same in every chapter. */
export function FindingChip({ id, title, tone = "ink" }: { id: string; title?: string; tone?: "ink" | "accent" }) {
  return (
    <span className={`hx-fchip hx-fchip--${tone}`}>
      <span className="hx-fchip__id" dir="ltr">
        {id}
      </span>
      {title ? <span className="hx-fchip__title">{title}</span> : null}
    </span>
  );
}

function useFinding(index: number) {
  const t = useTranslations("harbor.report");
  return (t.raw("findings") as Finding[])[index];
}

/** Characters revealed one by one while `play` is set (short questions only). */
function Typed({ text, play, offset = 0 }: { text: string; play: boolean; offset?: number }) {
  if (!play) return <>{text}</>;
  return (
    <span className="hx-typed">
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {Array.from(text).map((ch, i) => (
          <span key={i} className="hx-typed__ch" style={{ "--i": i + offset } as CSSProperties}>
            {ch}
          </span>
        ))}
      </span>
    </span>
  );
}

function BrowserBar({
  url,
  mode,
  he,
}: {
  url: string;
  mode?: "evidence" | "before" | "after";
  he?: boolean;
}) {
  const tr = (en: string, iw: string) => (he ? iw : en);
  return (
    <>
      <div className="hx-browser__bar">
        <span className="hx-browser__dots" aria-hidden>
          <i />
          <i />
          <i />
        </span>
        <span className="hx-browser__url" dir="ltr">
          <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden className="hx-browser__lock">
            <rect x="2.2" y="5.4" width="7.6" height="5.2" rx="1.2" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <path d="M4 5.4V3.8a2 2 0 0 1 4 0v1.6" fill="none" stroke="currentColor" strokeWidth="1.2" />
          </svg>
          <span>{url}</span>
        </span>
        {mode === "evidence" ? (
          <span className="hx-browser__audit-pill" aria-hidden="true">
            <i />
            {tr("Site check", "בדיקת אתר")}
          </span>
        ) : null}
      </div>
      {mode ? (
        <div className="hx-audit-strip" aria-hidden="true">
          <span className="hx-audit-strip__brand">
            {/* eslint-disable-next-line @next/next/no-img-element -- tiny static SailTru mark */}
            <img src="/images/sailtrue-mark.svg" alt="" width={11} height={11} />
            {tr("SailTru Inspector", "בדיקת SailTru")}
          </span>
          <span className="hx-audit-strip__metrics">
            <span className="hx-audit-chip" dir="ltr">1440px</span>
            {mode === "after" ? (
              <>
                <span className="hx-audit-chip is-ok" dir="ltr">LCP 1.1s</span>
                <span className="hx-audit-chip is-ok">
                  {tr("Schema ready ✓", "סכמה מעודכנת ✓")}
                </span>
              </>
            ) : (
              <>
                <span className="hx-audit-chip is-warn" dir="ltr">LCP 4.2s</span>
                <span className="hx-audit-chip is-alert">
                  {tr("4 issues found", "4 בעיות נמצאו")}
                </span>
              </>
            )}
          </span>
        </div>
      ) : null}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Find — an illustrative question to an AI assistant                  */
/* ------------------------------------------------------------------ */

export function AskDemo({ sub, inline }: DemoProps) {
  const t = useTranslations("harbor.ask");
  const f02 = useFinding(1);
  const providers = t.raw("providers") as string[];
  const level = inline ? 2 : sub;
  return (
    <Card className="hx-ask" inline={inline} sub={level}>
      <header className="hx-card__head">
        <p className="hx-ask__who">
          <ProviderMark id="chatgpt" size={18} />
          <span>{providers[0]}</span>
        </p>
        <Badge />
      </header>
      <div className="hx-chat-transcript">
        <div className="hx-ask__q">
          <p className="hx-ask__question">
            <Typed text={t("question")} play={!inline && sub === 0} />
          </p>
        </div>
        <div className="hx-ask__a hx-reserve" data-on={level >= 1}>
          <ProviderMark id="chatgpt" size={20} />
          <p className="hx-ask__answer">
            <Typed text={t("answerA")} play={!inline && sub === 1} />
            <mark className="hx-ask__issue" data-on={level >= 2}>
              <Typed text={t("answerB")} play={!inline && sub === 1} offset={Array.from(t("answerA")).length} />
            </mark>
          </p>
          <div className="hx-chat-tools" aria-hidden>
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
              <rect x="5" y="5" width="8.5" height="8.5" rx="1.6" />
              <path d="M3 11V3.8A1.3 1.3 0 0 1 4.3 2.5H11" />
            </svg>
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5.5 7.5 8 2.8c.9 0 1.4.7 1.3 1.7L9 6.8h3.7c.9 0 1.5.8 1.3 1.7l-.9 3.6a1.5 1.5 0 0 1-1.4 1.1H5.5V7.5Z" />
              <path d="M2.5 7.5h3v5.7h-3z" />
            </svg>
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M13 8a5 5 0 1 1-1.4-3.5" />
              <path d="M13 2.6v2.7h-2.7" />
            </svg>
          </div>
        </div>
      </div>
      <div className="hx-chat-composer" aria-hidden>
        <span>{t("composer")}</span>
        <span className="hx-chat-send">
          <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8 12.5V3.5M4 7.2 8 3.2l4 4" />
          </svg>
        </span>
      </div>
      <div className="hx-ask__capture hx-reserve" data-on={level >= 2}>
        <span className="hx-mini-label">{t("capture")}</span>
        <p className="hx-chat-insight">{t("issue")}</p>
        <FindingChip id={f02.id} title={f02.title} />
      </div>
      <p className="hx-card__foot hx-card__foot--muted">{t("note")}</p>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Evidence — Example Studio's service page                            */
/* ------------------------------------------------------------------ */

function ServicePage({
  mode,
  level,
  activeIssue,
}: {
  /** evidence: the observed page; before/after: the shipyard's change. */
  mode: "evidence" | "before" | "after";
  level: number;
  activeIssue?: string | null;
}) {
  const t = useTranslations("harbor.site");
  const tDock = useTranslations("harbor.dock");
  const locale = useLocale();
  const he = locale === "he";
  const tr = (en: string, iw: string) => (he ? iw : en);
  const nav = t.raw("nav") as string[];
  const bullets = t.raw("bullets") as string[];
  const footer = t.raw("footer") as string[];
  const fields = tDock.raw("fields") as string[];
  const footerLit = mode === "before" || (mode === "evidence" && level >= 1);
  return (
    <div className={`hx-page hx-page--${mode}`}>
      {mode === "evidence" ? <div className="hx-scan-beam" aria-hidden="true" /> : null}
      <div className="hx-page__nav">
        <span className="hx-page__brand">
          <span className="hx-page__monogram" aria-hidden="true">ES</span>
          {t("brand")}
        </span>
        <span className="hx-page__links">
          {nav.map((n, i) => (
            <span key={n} className={i === 1 ? "is-current" : undefined}>{n}</span>
          ))}
        </span>
      </div>
      <div className="hx-hero-wrap">
        <OfficeHeroPhoto he={he} />
        {mode === "evidence" ? (
          <span
            className={`hx-hotspot hx-hotspot--speed${activeIssue === "speed" ? " is-hot" : ""}`}
            aria-hidden="true"
            dir="ltr"
          >
            01
          </span>
        ) : null}
      </div>
      <div className="hx-page__body">
        <div className={`hx-page__main${mode === "evidence" ? " is-inspected" : ""}`}>
          <span className="hx-page__eyebrow" aria-hidden="true">
            {he ? "עיצוב חללי עבודה" : "COMMERCIAL INTERIORS"}
          </span>
          <p className="hx-page__title">{t("title")}</p>
          <p className="hx-page__lead">{t("lead")}</p>
          <ul className="hx-page__list">
            {bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
          {mode === "after" ? (
            <div className="hx-page__proof-strip" aria-hidden="true">
              <span className="hx-proof-star">★</span>
              <span>
                <b>{tr("42 offices delivered", "42 משרדים נמסרו")}</b> · {tr("6–10 wk avg", "6–10 שבועות בממוצע")}
              </span>
            </div>
          ) : null}
          {mode === "evidence" ? (
            <span
              className={`hx-hotspot-inline${activeIssue === "proof" ? " is-hot" : ""}`}
              data-on={level >= 1}
              aria-hidden="true"
            >
              <span className="hx-hotspot-dot" dir="ltr">04</span>
              {tr("0 case proof beside offer", "0 הוכחות ליד השירות")}
            </span>
          ) : null}
        </div>
        {/* The space beside the service description: missing (evidence), reserved (before) or the shipped scoping/booking action (after).
            Before and after share one grid cell, so the page keeps its size when the change lands. */}
        <div className="hx-page__side">
          {mode !== "evidence" ? (
            <div className={`hx-page__panel${mode === "after" ? " is-shown" : ""}`} aria-hidden={mode !== "after"}>
              <p className="hx-page__panel-title">{tDock("panelTitle")}</p>
              <p className="hx-page__panel-body">{tDock("panelBody")}</p>
              {fields.map((f) => (
                <span key={f} className="hx-page__field">
                  {f}
                </span>
              ))}
              <span className="hx-page__submit">
                {tDock("submit")} {he ? "←" : "→"}
              </span>
            </div>
          ) : null}
          {mode !== "after" ? (
            <div className={`hx-page__gap${activeIssue === "lead" ? " is-hot" : ""}`} data-on={mode === "before" || level >= 1}>
              <span className="hx-inspector-tag" dir="ltr" aria-hidden="true">
                {mode === "before" ? "aside.booking · empty" : "02 · lead-flow"}
              </span>
              <span className="hx-gap__pill" dir="ltr" aria-hidden="true">F01</span>
              <span className="hx-gap__label">
                {mode === "before" ? tDock("slot") : t("missing")}
              </span>
            </div>
          ) : null}
        </div>
      </div>
      <div className="hx-page__footer">
        <span className="hx-page__footer-links">
          {footer.map((f, i) => (
            <span key={f} className={i === footer.length - 1 && footerLit ? "hx-page__contact" : undefined}>
              {f}
            </span>
          ))}
        </span>
        {mode === "evidence" ? (
          <span className="hx-pin hx-pin--accent hx-pin--footer" data-on={level >= 1}>
            {t("footerOnly")}
          </span>
        ) : null}
      </div>
    </div>
  );
}

export function EvidenceDemo({ sub, inline }: DemoProps) {
  const t = useTranslations("harbor.site");
  const locale = useLocale();
  const he = locale === "he";
  const tr = (en: string, iw: string) => (he ? iw : en);
  const level = inline ? 2 : sub;
  const [focused, setFocused] = useState<"all" | "speed" | "lead" | "ai" | "proof">("all");

  const issueTabs: { id: "all" | "speed" | "lead" | "ai" | "proof"; label: string }[] = [
    { id: "all", label: tr("All 4 leaks", "כל 4 הדליפות") },
    { id: "speed", label: tr("4.2s Speed", "מהירות 4.2s") },
    { id: "lead", label: tr("Dead-end flow", "חסימת המרה") },
    { id: "ai", label: tr("AEO Schema", "סכמת AEO") },
    { id: "proof", label: tr("0 Proof", "0 הוכחות") },
  ];

  const isLit = (id: "speed" | "lead" | "ai") => focused === "all" || focused === id;

  return (
    <Card className="hx-site hx-site--3d" inline={inline} sub={level}>
      <header className="hx-card__head">
        <p className="hx-card__title">
          <span className="hx-scan-live-dot" aria-hidden="true" />
          {t("observed")}
        </p>
        <Badge />
      </header>

      {/* 3D Perspective Scan Stage with Pop-Up Floating Diagnostic Screens */}
      <div className="hx-scan-stage" data-focus={focused}>
        <div className="hx-scan-plane">
          <div className="hx-browser">
            <BrowserBar url={t("url")} mode="evidence" he={he} />
            <ServicePage mode="evidence" level={level} activeIssue={focused} />
          </div>
        </div>

        {/* 3D Pop-Up Screen 01: Mobile Speed / LCP Bottleneck */}
        <div
          className={`hx-pop3d hx-pop3d--speed${isLit("speed") ? " is-lit" : " is-dim"}${focused === "speed" ? " is-focused" : ""}`}
          data-on={level >= 0}
          aria-hidden="true"
        >
          <div className="hx-pop3d__inner">
            <div className="hx-pop3d__head">
              <span className="hx-pop3d__code" dir="ltr">01 · LCP</span>
              <span className="hx-pop3d__badge is-warn" dir="ltr">4.2s</span>
            </div>
            <div className="hx-pop3d__meter">
              <span className="hx-pop3d__bar" style={{ width: "82%" }} />
              <i className="hx-pop3d__target" />
            </div>
            <p className="hx-pop3d__text">
              {tr("4.8 MB hero stalls mobile ad clicks before fold.", "באנר 4.8 MB מעכב קליקים ממומנים בנייד.")}
            </p>
          </div>
        </div>

        {/* 3D Pop-Up Screen 02: Dead-End Lead Flow (F01) */}
        <div
          className={`hx-pop3d hx-pop3d--lead${isLit("lead") ? " is-lit" : " is-dim"}${focused === "lead" ? " is-focused" : ""}`}
          data-on={level >= 1}
          aria-hidden="true"
        >
          <div className="hx-pop3d__inner">
            <div className="hx-pop3d__head">
              <span className="hx-pop3d__code is-cobalt" dir="ltr">02 · F01</span>
              <span className="hx-pop3d__badge is-cobalt">{tr("Lead leak", "דליפת לידים")}</span>
            </div>
            <p className="hx-pop3d__title">
              {tr("No instant scoping or booking", "בלי אפיון או תיאום שיחה")}
            </p>
            <p className="hx-pop3d__text">
              {tr("Buyers leave for rivals who show timeline & book in 60s.", "לקוחות עוברים למתחרים עם לו״ז וקביעת שיחה בדקה.")}
            </p>
          </div>
        </div>

        {/* 3D Pop-Up Screen 03: AI Visibility / Schema Mismatch (F02) */}
        <div
          className={`hx-pop3d hx-pop3d--ai${isLit("ai") ? " is-lit" : " is-dim"}${focused === "ai" ? " is-focused" : ""}`}
          data-on={level >= 2}
          aria-hidden="true"
        >
          <div className="hx-pop3d__inner">
            <div className="hx-pop3d__head">
              <span className="hx-pop3d__icons">
                <ProviderMark id="chatgpt" size={13} />
                <ProviderMark id="google" size={13} />
              </span>
              <span className="hx-pop3d__code" dir="ltr">03 · AEO SCHEMA</span>
            </div>
            <div className="hx-pop3d__diff" dir="ltr">
              <span className="is-bad">Residential</span>
              <em>≠</em>
              <span className="is-miss">B2B Office</span>
            </div>
            <p className="hx-pop3d__text">
              {tr("ChatGPT and Google name 2 competitors for office work.", "ChatGPT וגוגל ממליצים על 2 מתחרים לעיצוב משרדים.")}
            </p>
          </div>
        </div>
      </div>

      {/* Interactive 4-Issue Inspector Switcher */}
      <div className="hx-scan-tabs" role="tablist" aria-label={tr("Inspect detected issues", "בחינת הממצאים")}>
        {issueTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={focused === tab.id}
            className={focused === tab.id ? "is-active" : undefined}
            onClick={() => setFocused(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <p className="hx-card__foot hx-card__foot--muted">{t("caveat")}</p>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Report — three priorities, the selected one expanded                */
/* ------------------------------------------------------------------ */

export function ReportDemo({ sub, inline }: DemoProps) {
  const t = useTranslations("harbor.report");
  const tFields = useTranslations("harbor.report.fields");
  const findings = t.raw("findings") as Finding[];
  const level = inline ? 2 : sub;
  const brief = ["observed", "evidence", "action"] as const;
  return (
    <Card className="hx-report" inline={inline} sub={level}>
      <header className="hx-card__head">
        <div>
          <p className="hx-card__title">{t("title")}</p>
          <p className="hx-card__sub">{t("business")}</p>
        </div>
        <Badge />
      </header>
      <p className="hx-mini-label">{t("priorities")}</p>
      <ol className="hx-prio" data-level={level}>
        {findings.map((f, i) => (
          <li
            key={f.id}
            className={`hx-prio__row${i === 0 && level >= 1 ? " is-selected" : ""}${i > 0 && level >= 1 ? " is-muted" : ""}`}
            style={{ "--i": i } as CSSProperties}
          >
            <div className="hx-prio__head">
              <span className="hx-prio__rank">{i + 1}</span>
              <FindingChip id={f.id} tone={i === 0 && level >= 1 ? "accent" : "ink"} />
              <span className="hx-prio__title">{f.title}</span>
              {i === 0 ? (
                <span className="hx-prio__tag" data-on={level >= 1}>
                  {t("selected")}
                </span>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
      {/* The selected priority opens below the list, into space kept for it. */}
      <div className="hx-prio__open hx-reserve" data-on={level >= 2}>
        <div className="hx-prio__open-head">
          <FindingChip id={findings[0].id} tone="accent" />
        </div>
        <dl className="hx-prio__detail">
          {brief.map((key) => (
            <div key={key} className={`hx-prio__field hx-prio__field--${key}`}>
              <dt>{tFields(key)}</dt>
              <dd>{t(`brief.${key}`)}</dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="hx-card__foot hx-card__foot--muted">{t("full")}</p>
    </Card>
  );
}

/** The complete sample report, rendered as a realistic interactive SailTru Site Analysis workspace. */
export function SampleReport() {
  const he = useLocale() === "he";
  const tr = (en: string, iw: string) => (he ? iw : en);
  const t = useTranslations("harbor.report");
  const s = useTranslations("harbor.sample");
  const fields = useTranslations("harbor.report.fields");
  const findings = t.raw("findings") as Finding[];
  const [selected, setSelected] = useState(0);
  const finding = findings[selected];
  const titles = s.raw("findingTitles") as string[];
  const previews = s.raw("previews") as { before: string; after: string; note: string }[];
  const preview = previews[selected];

  const scorecard = he
    ? [
        { area: "מסלול פנייה", status: "קישור רק בתחתית", tone: "warn", code: "F01" },
        { area: "תשובות AI", status: "תיאור לא מדויק", tone: "warn", code: "F02" },
        { area: "מתחרים", status: "תהליך חסר", tone: "muted", code: "F03" },
        { area: "בהירות הצעה", status: "4 עמודים נבדקו", tone: "ok", code: "✓" },
      ]
    : [
        { area: "Contact & booking", status: "Footer link only", tone: "warn", code: "F01" },
        { area: "AI search", status: "Described wrong", tone: "warn", code: "F02" },
        { area: "Competitors", status: "No process shown", tone: "muted", code: "F03" },
        { area: "Offer clarity", status: "4 pages checked", tone: "ok", code: "✓" },
      ];

  return (
    <article className="report-workspace" aria-labelledby="sample-report-title">
      {/* Crisp browser / SailTru workspace chrome */}
      <div className="rw-chrome" aria-hidden="true">
        <span className="rw-chrome__dots"><i /><i /><i /></span>
        <span className="rw-chrome__url" dir="ltr">
          <svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.2">
            <rect x="2.2" y="5.4" width="7.6" height="5.2" rx="1.2" />
            <path d="M4 5.4V3.8a2 2 0 0 1 4 0v1.6" />
          </svg>
          app.sailtru.com/report/example-studio
        </span>
        <span className="rw-chrome__tag">{tr("Sample report", "דוח לדוגמה")}</span>
      </div>

      {/* Unified top workspace bar */}
      <header className="rw-toolbar">
        <div className="rw-brand-group">
          <span className="rw-logo-tile" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element -- static SVG brand mark */}
            <img src="/images/sailtrue-mark.svg" alt="" width={17} height={17} />
          </span>
          <span className="rw-wordmark">
            SailTru<span>{s("workspaceLabel")}</span>
          </span>
        </div>
        <div className="rw-toolbar__meta">
          <span className="rw-scope-line" aria-hidden="true">
            {tr("4 pages · 3 AI tools · 3 competitors", "4 עמודים · 3 כלי AI · 3 מתחרים")}
          </span>
          <span className="rw-target-pill" dir="ltr">examplestudio.com</span>
          <span className="rw-sample">
            <span aria-hidden="true" />
            {s("edition")}
          </span>
        </div>
      </header>

      {/* Two-pane app workspace: Left Navigation Rail + Right Open Inspection Canvas */}
      <div className="rw-shell">
        <aside className="rw-rail">
          <div className="rw-rail__client">
            <div className="rw-client-row">
              <span className="rw-client-avatar" aria-hidden="true">ES</span>
              <p className="rw-caption">{s("preparedFor")}</p>
            </div>
            <h3 id="sample-report-title">{s("documentTitle")}</h3>
            <p className="rw-rail__overview">{s("overview")}</p>
          </div>

          <nav className="rw-opportunities" aria-label={t("priorities")}>
            <span className="rw-rail__label">{t("priorities")}</span>
            {findings.map((f, i) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={selected === i}
                aria-controls="rw-detail"
                className={selected === i ? "is-active" : undefined}
                onClick={() => setSelected(i)}
              >
                {selected === i ? (
                  <motion.span
                    layoutId="rw-active-bar"
                    className="rw-active-bar"
                    transition={SPRING_INDICATOR}
                    aria-hidden="true"
                  />
                ) : null}
                <span className="rw-opportunity-meta">
                  <span className="rw-number" dir="ltr">{f.id}</span>
                  <span className="rw-area-tag">{f.area}</span>
                  {i === 0 ? (
                    <span className="rw-start-tag">{tr("Start", "התחלה")}</span>
                  ) : null}
                </span>
                <strong>{titles[i]}</strong>
              </button>
            ))}
          </nav>

          <div className="rw-ledger" aria-label={tr("Audit summary across four areas", "סיכום הבדיקה בארבעה תחומים")}>
            <span className="rw-rail__label">{tr("Audit status", "סטטוס בדיקה")}</span>
            <ul>
              {scorecard.map((item) => (
                <li key={item.area} data-tone={item.tone}>
                  <span className="rw-ledger__area">{item.area}</span>
                  <span className="rw-ledger__val">{item.status}</span>
                  <em dir="ltr">{item.code}</em>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Right Inspection Canvas — pure open editorial & visual stage */}
        <section id="rw-detail" className="rw-detail" aria-labelledby="rw-detail-title" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={finding.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.34, ease: EASE_SILK }}
            >
              <header className="rw-detail-header">
                <div className="rw-detail-badges">
                  <span className="rw-finding-pill" dir="ltr">{finding.id}</span>
                  <span className="rw-caption">{s("findingLabel")} 0{selected + 1} · {finding.area}</span>
                </div>
                <h4 id="rw-detail-title">{titles[selected]}</h4>
              </header>

              {/* Hero Visual Evidence & Before/After Stage */}
              <div className="rw-stage">
                {selected === 0 && (
                  <div className="rw-visual-split" aria-hidden="true">
                    <motion.div
                      className="rw-split-pane rw-split-pane--before"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.42, delay: 0.04, ease: EASE_SILK }}
                    >
                      <div className="rw-split-head">
                        <span className="rw-caption">{s("today")}</span>
                        <span className="rw-comp-tag rw-comp-tag--before">{tr("Current friction", "חיכוך קיים")}</span>
                      </div>
                      <div className="rw-site-shot">
                        <div className="rw-site-shot__photo">
                          {/* eslint-disable-next-line @next/next/no-img-element -- static optimized architectural photo */}
                          <img src="/images/example-studio-office.jpg" alt="" width={480} height={268} loading="lazy" />
                          <span className="rw-site-shot__url" dir="ltr">/services/office-interiors</span>
                        </div>
                        <div className="rw-site-shot__body">
                          <div className="rw-site-shot__copy">
                            <b>{tr("Office interiors", "עיצוב משרדים")}</b>
                            <i /><i className="short" />
                          </div>
                          <div className="rw-site-shot__empty">
                            <span>{tr("No CTA beside service", "אין כפתור פנייה")}</span>
                          </div>
                        </div>
                        <div className="rw-site-shot__foot">
                          <span>{tr("About · Journal ·", "אודות · יומן ·")}</span>
                          <em>{tr("Contact", "צור קשר")}</em>
                        </div>
                      </div>
                      <p className="rw-split-caption">{preview.before}</p>
                    </motion.div>

                    <motion.div
                      className="rw-split-pane rw-split-pane--after"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.44, delay: 0.12, ease: EASE_SILK }}
                    >
                      <div className="rw-split-head">
                        <span className="rw-caption">{s("proposed")}</span>
                        <span className="rw-comp-tag rw-comp-tag--after">{tr("Recommended action", "פעולה מומלצת")}</span>
                      </div>
                      <div className="rw-site-shot is-improved">
                        <div className="rw-site-shot__photo">
                          {/* eslint-disable-next-line @next/next/no-img-element -- static optimized architectural photo */}
                          <img src="/images/example-studio-office.jpg" alt="" width={480} height={268} loading="lazy" />
                          <span className="rw-site-shot__url" dir="ltr">/services/office-interiors</span>
                        </div>
                        <div className="rw-site-shot__body">
                          <div className="rw-site-shot__copy">
                            <b>{tr("Office interiors", "עיצוב משרדים")}</b>
                            <i /><i className="short" />
                          </div>
                          <div className="rw-site-shot__cta-card">
                            <strong>{tr("Project scoping", "אפיון פרויקט")}</strong>
                            <span className="rw-site-shot__btn">
                              {tr("Book a 15-min scoping call →", "תאמו שיחת אפיון ←")}
                            </span>
                          </div>
                        </div>
                        <div className="rw-site-shot__foot is-clean">
                          <span>{tr("About · Journal · Contact", "אודות · יומן · צור קשר")}</span>
                        </div>
                      </div>
                      <p className="rw-split-caption">{preview.note}</p>
                    </motion.div>
                  </div>
                )}

                {selected === 1 && (
                  <div className="rw-ai-stage" aria-hidden="true">
                    <div className="rw-ai-prompt">
                      <span className="rw-ai-prompt__tag">{tr("Question tested", "שאלה שנבדקה")}</span>
                      <p>“{tr("Who are the best office interior designers in the city?", "מי מעצבי הפנים המומלצים למשרדים בעיר?")}”</p>
                    </div>
                    <div className="rw-ai-table">
                      {[
                        { id: "chatgpt" as const, name: "ChatGPT", quote: tr("“Example Studio focuses on residential homes.”", "״Example Studio מתמקד בעיצוב בתים.״"), status: tr("Wrong focus", "תיאור שגוי") },
                        { id: "perplexity" as const, name: "Perplexity", quote: tr("Recommends Northfield Studio & Harbor & Pine for offices.", "ממליץ על Northfield ו־Harbor & Pine למשרדים."), status: tr("Competitors named", "מתחרים הומלצו") },
                        { id: "google" as const, name: "Google AI Overviews", quote: tr("Office portfolio isn’t mentioned in the summary.", "פרויקטי המשרדים לא מופיעים בסיכום."), status: tr("Not mentioned", "לא הוזכר") },
                      ].map((engine, idx) => (
                        <motion.div
                          key={engine.id}
                          className="rw-ai-table__row"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.36, delay: 0.05 + idx * 0.06, ease: EASE_SILK }}
                        >
                          <span className="rw-ai-table__engine">
                            <ProviderMark id={engine.id} size={16} />
                            <b>{engine.name}</b>
                          </span>
                          <span className="rw-ai-table__quote">{engine.quote}</span>
                          <span className="rw-ai-table__status">{engine.status}</span>
                        </motion.div>
                      ))}
                    </div>
                    <div className="rw-ai-target">
                      <span className="rw-comp-tag rw-comp-tag--after">{tr("What we want AI to see", "איך זה אמור להיראות")}</span>
                      <p>{preview.after} · {preview.note}</p>
                    </div>
                  </div>
                )}

                {selected === 2 && (
                  <div className="rw-rival-stage" aria-hidden="true">
                    <table className="rw-matrix-table">
                      <thead>
                        <tr>
                          <th>{tr("Studio", "סטודיו")}</th>
                          <th>{tr("Process stages", "שלבי עבודה")}</th>
                          <th>{tr("Timeline shown", "לוח זמנים")}</th>
                          <th>{tr("First call explained", "שיחה ראשונה")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td><b>Northfield Studio</b></td>
                          <td className="is-yes">✓ {tr("3 stages", "3 שלבים")}</td>
                          <td className="is-yes">✓ {tr("6–10 weeks", "6–10 שבועות")}</td>
                          <td className="is-yes">✓ {tr("Shown", "מוסבר")}</td>
                        </tr>
                        <tr>
                          <td><b>Harbor &amp; Pine</b></td>
                          <td className="is-yes">✓ {tr("4 stages", "4 שלבים")}</td>
                          <td className="is-yes">✓ {tr("By scope", "לפי היקף")}</td>
                          <td className="is-yes">✓ {tr("Shown", "מוסבר")}</td>
                        </tr>
                        <tr className="is-you">
                          <td><b>Example Studio</b></td>
                          <td className="is-no">✕ {tr("Missing", "חסר")}</td>
                          <td className="is-no">✕ {tr("Missing", "חסר")}</td>
                          <td className="is-no">✕ {tr("Missing", "חסר")}</td>
                        </tr>
                      </tbody>
                    </table>
                    <div className="rw-process-target">
                      <span className="rw-comp-tag rw-comp-tag--after">{tr("Proposed on service pages", "מוצע בעמודי השירות")}</span>
                      <div className="rw-process-steps">
                        <span><b>01</b> {tr("Discovery call", "שיחת היכרות")}</span>
                        <em>{he ? "←" : "→"}</em>
                        <span><b>02</b> {tr("Design proposal", "הצעת עיצוב")}</span>
                        <em>{he ? "←" : "→"}</em>
                        <span><b>03</b> {tr("Project delivery", "מסירת הפרויקט")}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Open 2-column Editorial Analysis — zero nested boxes */}
              <div className="rw-editorial-grid">
                <dl className="rw-prose">
                  <div>
                    <dt>{fields("observed")}</dt>
                    <dd>{finding.observed}</dd>
                  </div>
                  <div>
                    <dt>{fields("why")}</dt>
                    <dd>{finding.why}</dd>
                  </div>
                  <div>
                    <dt>{fields("evidence")}</dt>
                    <dd>
                      {finding.evidence}
                      {selected === 0 && (
                        <span className="rw-inline-paths" dir="ltr" aria-hidden="true">
                          <span>/services/office-interiors</span>
                          <span>/services/workspace-design</span>
                          <span>/services/fit-out</span>
                          <span>/services/lighting</span>
                        </span>
                      )}
                    </dd>
                  </div>
                </dl>

                <div className="rw-action-col">
                  <div className="rw-next-action">
                    <h5>
                      <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10" />
                      </svg>
                      {fields("action")}
                    </h5>
                    <p>{finding.action}</p>
                  </div>

                  <div className="rw-validation">
                    <h5>{fields("uncertainty")}</h5>
                    <p>{finding.uncertainty}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </section>
      </div>

      <footer className="rw-footer">
        <span>{s("sampleFooter")}</span>
        <span className="rw-footer-brand">SailTru</span>
      </footer>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Build — the selected recommendation becomes the page change         */
/* ------------------------------------------------------------------ */

export function BuildDemo({ sub, inline }: DemoProps) {
  const t = useTranslations("harbor.dock");
  const tSite = useTranslations("harbor.site");
  const locale = useLocale();
  const he = locale === "he";
  const after = sub >= 1;
  if (inline) {
    return (
      <Card className="hx-build hx-build--pair" inline sub={2}>
        {(["before", "after"] as const).map((mode) => (
          <div key={mode} className="hx-build__pane">
            <p className={`hx-build__state${mode === "after" ? " is-after" : ""}`}>{t(mode)}</p>
            <div className="hx-browser">
              <ServicePage mode={mode} level={2} />
            </div>
          </div>
        ))}
        <p className="hx-card__foot">
          <span className="hx-dot is-done" aria-hidden />
          {t("handover")}
        </p>
      </Card>
    );
  }
  return (
    <Card className="hx-build" sub={sub}>
      <header className="hx-card__head">
        <span className="hx-toggle" aria-hidden>
          <span className={!after ? "is-on" : undefined}>{t("before")}</span>
          <span className={after ? "is-on is-after" : undefined}>{t("after")}</span>
        </span>
        <Badge />
      </header>
      <div className="hx-browser">
        <BrowserBar url={tSite("url")} mode={after ? "after" : "before"} he={he} />
        <ServicePage mode={after ? "after" : "before"} level={sub} />
      </div>
      <p className="hx-build__shipped" data-on={sub >= 2}>
        <span className="hx-dot is-done" aria-hidden />
        <strong>{t("shipped")}</strong>
        <span>{t("handover")}</span>
      </p>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Custom systems — one step and one output at a time                  */
/* ------------------------------------------------------------------ */

/** Which flow step each line makes active: research, brief, approval, then the CRM handoff. */
const FLOW_ACTIVE = [1, 2, 3, 4];

export function WorkflowDemo({ sub, inline }: DemoProps) {
  const t = useTranslations("harbor.workflow");
  const flow = t.raw("flow") as FlowStep[];
  const active = inline ? flow.length : FLOW_ACTIVE[Math.min(sub, FLOW_ACTIVE.length - 1)];
  const state = (i: number) => {
    if (inline) return "done";
    if (i < active) return "done";
    if (i === active) return "active";
    return i === 4 && sub >= 2 ? "held" : "waiting";
  };
  return (
    <Card className="hx-flow" inline={inline} sub={inline ? 9 : sub}>
      <header className="hx-card__head">
        <div>
          <p className="hx-card__title">{t("title")}</p>
          <p className="hx-flow__origin">{t("origin")}</p>
        </div>
        <Badge />
      </header>
      <div className="hx-flow__canvas">
        <ol className="hx-flow__chain">
          {flow.map((step, i) => {
            const st = state(i);
            return (
              <li key={step.label} className={`hx-flow__node is-${st}${i === 3 ? " is-human" : ""}`}>
                <span className="hx-flow__index" aria-hidden>
                  {i === 3 ? <PersonGlyph /> : st === "done" ? <Check /> : i + 1}
                </span>
                <span className="hx-flow__label">{step.label}</span>
              </li>
            );
          })}
        </ol>
      </div>
      {inline ? (
        <ol className="hx-flow__list">
          {flow.map((step, i) => (
            <li key={step.label} className={i === 3 ? "is-human" : undefined}>
              <p className="hx-flow__list-label">
                {i + 1}. {step.label}
              </p>
              <p className="hx-flow__out">{step.out}</p>
              {i === 3 ? (
                <p className="hx-flow__approved">
                  <Check />
                  {t("approved")}
                </p>
              ) : null}
            </li>
          ))}
        </ol>
      ) : (
        <div className="hx-flow__output">
          {/* All outputs share one space; only the active step's output is shown. */}
          {flow.map((step, i) =>
            i === 0 ? null : (
              <div key={step.label} className="hx-flow__panel" data-on={i === active}>
                <div className="hx-flow__panel-head">
                  <p className="hx-mini-label">
                    {t("outputLabel")} · {step.label}
                  </p>
                  {i === 4 ? (
                    /* eslint-disable-next-line @next/next/no-img-element -- tiny static SVG mark */
                    <img src="/images/brands/hubspot-color.svg" alt="" width={16} height={16} className="hx-flow__crm-mark" aria-hidden />
                  ) : null}
                </div>
                <p className="hx-flow__out">{step.out}</p>
                {i === 3 ? (
                  <p className="hx-flow__gate">
                    <LockIcon />
                    {t("waiting")}
                  </p>
                ) : null}
                {i === 4 ? (
                  <p className="hx-flow__approved">
                    <Check />
                    {t("approved")}
                  </p>
                ) : null}
              </div>
            )
          )}
        </div>
      )}
      <p className="hx-card__foot hx-card__foot--muted">{t("notScan")}</p>
    </Card>
  );
}

function PersonGlyph() {
  return (
    <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden>
      <circle cx="8" cy="5.2" r="2.8" fill="currentColor" />
      <path d="M2.6 14.2c.6-3 2.8-4.6 5.4-4.6s4.8 1.6 5.4 4.6" fill="currentColor" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Review — the delivered change, its measurement and the next call    */
/* ------------------------------------------------------------------ */

export function ReviewDemo({ sub, inline }: DemoProps) {
  const t = useTranslations("harbor.measure");
  const options = t.raw("options") as string[];
  const level = inline ? 2 : sub;
  return (
    <Card className="hx-review" inline={inline} sub={level}>
      <header className="hx-card__head">
        <p className="hx-review__delivered">
          <span className="hx-dot is-done" aria-hidden />
          <span className="hx-mini-label">{t("delivered")}</span>
        </p>
        <Badge />
      </header>
      <h3 className="hx-review__headline">
        <AccentText text={t("headline")} as="em" />
      </h3>
      <p className="hx-review__change">{t("change")}</p>
      <div className="hx-review__metric">
        <span className="hx-mini-label hx-review__metric-label">
          <TargetIcon />
          {t("measureLabel")}
        </span>
        <p>{t("metric")}</p>
      </div>
      <div className="hx-review__compare hx-reserve" data-on={level >= 1}>
        <div className="hx-review__col">
          <span className="hx-mini-label">{t("baselineLabel")}</span>
          <span className="hx-review__status">{t("baselineStatus")}</span>
          <p>{t("baseline")}</p>
        </div>
        <div className="hx-review__col is-after">
          <span className="hx-mini-label">{t("afterLabel")}</span>
          <span className="hx-review__status">{t("afterStatus")}</span>
          <p>{t("after")}</p>
        </div>
        <p className="hx-review__none">{t("noNumbers")}</p>
      </div>
      <div className="hx-review__decide hx-reserve" data-on={level >= 2}>
        <span className="hx-mini-label">{t("decideLabel")}</span>
        <ul className="hx-chips hx-chips--options" data-on={level >= 2}>
          {options.map((o, i) => (
            <li key={o} style={{ "--i": i } as CSSProperties} className={i === options.length - 1 ? "is-next" : undefined}>
              {o}
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

/** The demonstration for a step (1–6). */
export function StepDemo({ step, sub, inline }: { step: number; sub: number; inline?: boolean }) {
  switch (step) {
    case 1:
      return <AskDemo sub={sub} inline={inline} />;
    case 2:
      return <EvidenceDemo sub={sub} inline={inline} />;
    case 3:
      return <ReportDemo sub={sub} inline={inline} />;
    case 4:
      return <BuildDemo sub={sub} inline={inline} />;
    case 5:
      return <WorkflowDemo sub={sub} inline={inline} />;
    case 6:
      return <ReviewDemo sub={sub} inline={inline} />;
    default:
      return null;
  }
}
