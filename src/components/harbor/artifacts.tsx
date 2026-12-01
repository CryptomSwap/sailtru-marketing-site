"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState, type CSSProperties, type ReactNode } from "react";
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

/** Warm paper-and-ink architectural elevation illustration matching the 3D harbor aesthetic. */
function OfficeIllustration() {
  return (
    <div className="hx-office-visual" aria-hidden>
      <svg viewBox="0 0 420 96" preserveAspectRatio="xMidYMid slice" className="hx-office-svg">
        <defs>
          <linearGradient id="hx-sky-wash" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#dfeae7" />
            <stop offset="100%" stopColor="#f3efe5" />
          </linearGradient>
          <linearGradient id="hx-wall-wash" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f6f1e6" />
            <stop offset="100%" stopColor="#e8e0cf" />
          </linearGradient>
        </defs>
        {/* Warm plaster back wall & timber floor */}
        <rect width="420" height="72" fill="url(#hx-wall-wash)" />
        <rect y="72" width="420" height="24" fill="#dfd5c1" />
        <line x1="0" y1="72" x2="420" y2="72" stroke="#22252b" strokeWidth="1.2" strokeOpacity="0.45" />

        {/* Three tall architectural gallery windows */}
        {[28, 118, 208].map((wx) => (
          <g key={wx}>
            <rect x={wx} y="10" width="74" height="58" rx="1.5" fill="url(#hx-sky-wash)" stroke="#22252b" strokeWidth="1.4" />
            <line x1={wx + 37} y1="10" x2={wx + 37} y2="68" stroke="#22252b" strokeWidth="1" strokeOpacity="0.55" />
            <line x1={wx} y1="44" x2={wx + 74} y2="44" stroke="#22252b" strokeWidth="1" strokeOpacity="0.45" />
            {/* Soft diagonal daylight reflection */}
            <path d={`M${wx + 8} 67 L${wx + 24} 12 L${wx + 34} 12 L${wx + 18} 67 Z`} fill="#ffffff" fillOpacity="0.34" />
          </g>
        ))}

        {/* Two minimalist pendant lamps */}
        {[120, 212].map((lx) => (
          <g key={lx}>
            <line x1={lx} y1="0" x2={lx} y2="23" stroke="#22252b" strokeWidth="1.2" />
            <path d={`M${lx - 13} 30 C${lx - 13} 23, ${lx + 13} 23, ${lx + 13} 30 Z`} fill="#22252b" />
            <ellipse cx={lx} cy="30" rx="8" ry="2.2" fill="#ffe2a0" />
          </g>
        ))}

        {/* Sunlit oak studio table & chair silhouettes */}
        <path d="M88 64 L244 64 L254 71 L78 71 Z" fill="#c7b293" stroke="#22252b" strokeWidth="1.35" strokeLinejoin="round" />
        <line x1="94" y1="71" x2="90" y2="91" stroke="#22252b" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="238" y1="71" x2="242" y2="91" stroke="#22252b" strokeWidth="1.6" strokeLinecap="round" />
        {/* Laptop & architectural roll on desk */}
        <path d="M138 64 L144 55 L164 55 L160 64 Z" fill="#fffdf8" stroke="#22252b" strokeWidth="1.2" strokeLinejoin="round" />
        <rect x="178" y="60.5" width="28" height="3.5" rx="1.5" fill="#fffdf8" stroke="#22252b" strokeWidth="1.1" />

        {/* Architectural framed artwork on right wall */}
        <rect x="304" y="16" width="38" height="44" rx="1.5" fill="#fffdf8" stroke="#22252b" strokeWidth="1.3" />
        <circle cx="323" cy="34" r="9" fill="#e4e9fc" stroke="#2448e0" strokeWidth="1.1" />
        <path d="M311 52 Q323 40 335 52" fill="none" stroke="#22252b" strokeWidth="1.1" />

        {/* Potted studio ficus on right */}
        <path d="M366 86 L370 67 L388 67 L392 86 Z" fill="#b99c7b" stroke="#22252b" strokeWidth="1.35" strokeLinejoin="round" />
        <path d="M379 67 L379 44" stroke="#22252b" strokeWidth="1.4" strokeLinecap="round" />
        <ellipse cx="371" cy="48" rx="9" ry="5.5" transform="rotate(-24 371 48)" fill="#8ba18d" stroke="#22252b" strokeWidth="1.2" />
        <ellipse cx="387" cy="45" rx="9.5" ry="5.5" transform="rotate(20 387 45)" fill="#768e79" stroke="#22252b" strokeWidth="1.2" />
        <ellipse cx="379" cy="36" rx="7.5" ry="6" fill="#99ae9a" stroke="#22252b" strokeWidth="1.2" />
      </svg>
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

function BrowserBar({ url }: { url: string }) {
  return (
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
    </div>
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
}: {
  /** evidence: the observed page; before/after: the shipyard's change. */
  mode: "evidence" | "before" | "after";
  level: number;
}) {
  const t = useTranslations("harbor.site");
  const tDock = useTranslations("harbor.dock");
  const nav = t.raw("nav") as string[];
  const bullets = t.raw("bullets") as string[];
  const footer = t.raw("footer") as string[];
  const fields = tDock.raw("fields") as string[];
  const footerLit = mode === "before" || (mode === "evidence" && level >= 1);
  return (
    <div className={`hx-page hx-page--${mode}`}>
      <div className="hx-page__nav">
        <span className="hx-page__brand">{t("brand")}</span>
        <span className="hx-page__links">
          {nav.map((n) => (
            <span key={n}>{n}</span>
          ))}
        </span>
      </div>
      <OfficeIllustration />
      <div className="hx-page__body">
        <div className={`hx-page__main${mode === "evidence" && level === 0 ? " is-lit" : ""}`}>
          <p className="hx-page__title">{t("title")}</p>
          <p className="hx-page__lead">{t("lead")}</p>
          <ul className="hx-page__list">
            {bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
          {mode === "evidence" ? (
            <span className="hx-pin hx-pin--ink" data-on={level >= 0}>
              <Check />
              {t("serviceOk")}
            </span>
          ) : null}
        </div>
        {/* The space beside the service description: missing (evidence), reserved (before) or the shipped enquiry action (after).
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
              <span className="hx-page__submit">{tDock("submit")}</span>
            </div>
          ) : null}
          {mode !== "after" ? (
            <div className="hx-page__gap" data-on={mode === "before" || level >= 2}>
              <span>{mode === "before" ? tDock("slot") : t("missing")}</span>
            </div>
          ) : null}
        </div>
      </div>
      <div className="hx-page__footer">
        {footer.map((f, i) => (
          <span key={f} className={i === footer.length - 1 && footerLit ? "hx-page__contact" : undefined}>
            {f}
          </span>
        ))}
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
  const f01 = useFinding(0);
  const level = inline ? 2 : sub;
  return (
    <Card className="hx-site" inline={inline} sub={level}>
      <header className="hx-card__head">
        <p className="hx-card__title">{t("observed")}</p>
        <Badge />
      </header>
      <div className="hx-browser">
        <BrowserBar url={t("url")} />
        <ServicePage mode="evidence" level={level} />
      </div>
      <div className="hx-site__finding" data-on={level >= 2}>
        <FindingChip id={f01.id} title={f01.title} tone="accent" />
        <p className="hx-site__where">
          {t("where")}{" "}
          <span dir="ltr">{t("url").slice(t("url").indexOf("/"))}</span>
        </p>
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
        { area: "חוויית אתר", status: "פער ב־CTA", tone: "warn", code: "F01" },
        { area: "נראות ב־AI", status: "סיווג חלקי", tone: "warn", code: "F02" },
        { area: "מתחרים", status: "תהליך חסר", tone: "muted", code: "F03" },
        { area: "בהירות הצעה", status: "4 עמודים נסרקו", tone: "ok", code: "✓" },
      ]
    : [
        { area: "Website UX", status: "Footer-only CTA", tone: "warn", code: "F01" },
        { area: "AI Visibility", status: "Residential-only", tone: "warn", code: "F02" },
        { area: "Competitors", status: "No process shown", tone: "muted", code: "F03" },
        { area: "Offer Clarity", status: "4 pages audited", tone: "ok", code: "✓" },
      ];

  return (
    <article className="report-workspace" aria-labelledby="sample-report-title">
      {/* Realistic SailTru app chrome */}
      <div className="rw-chrome" aria-hidden="true">
        <span className="rw-chrome__dots"><i /><i /><i /></span>
        <span className="rw-chrome__url" dir="ltr">
          <svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.2">
            <rect x="2.2" y="5.4" width="7.6" height="5.2" rx="1.2" />
            <path d="M4 5.4V3.8a2 2 0 0 1 4 0v1.6" />
          </svg>
          app.sailtru.com/report/example-studio
        </span>
        <span className="rw-chrome__tag">{tr("Live audit view", "תצוגת דוח חיה")}</span>
      </div>

      {/* App toolbar */}
      <header className="rw-toolbar">
        <div className="rw-brand-group">
          <span className="rw-logo-tile" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element -- static SVG brand mark */}
            <img src="/images/sailtrue-mark.svg" alt="" width={18} height={18} />
          </span>
          <span className="rw-wordmark">
            SailTru<span>{s("workspaceLabel")}</span>
          </span>
        </div>
        <div className="rw-toolbar__meta">
          <span className="rw-target-pill" dir="ltr">examplestudio.com</span>
          <span className="rw-sample">
            <span aria-hidden="true" />
            {s("edition")}
          </span>
        </div>
      </header>

      {/* Executive overview + 4-dimension audit scorecard */}
      <div className="rw-overview">
        <div className="rw-overview__copy">
          <div className="rw-client-row">
            <span className="rw-client-avatar" aria-hidden="true">ES</span>
            <p className="rw-caption">{s("preparedFor")}</p>
          </div>
          <h3 id="sample-report-title">{s("documentTitle")}</h3>
          <p className="rw-overview__body">{s("overview")}</p>
          <div className="rw-audit-scope" aria-hidden="true">
            <span>{tr("4 service pages captured", "4 עמודי שירות נסרקו")}</span>
            <span>{tr("3 AI engines checked", "3 מנועי AI נבדקו")}</span>
            <span>{tr("3 local rivals compared", "3 מתחרים הושוו")}</span>
          </div>
        </div>

        <div className="rw-scorecard" aria-label={tr("Audit summary across four areas", "סיכום הבדיקה בארבעה תחומים")}>
          <span className="rw-scorecard__label">{tr("Diagnostic summary", "סיכום אבחון")}</span>
          <ul>
            {scorecard.map((item) => (
              <li key={item.area} data-tone={item.tone}>
                <div>
                  <b>{item.area}</b>
                  <span>{item.status}</span>
                </div>
                <em dir="ltr">{item.code}</em>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Interactive 3-opportunity priority cards */}
      <nav className="rw-opportunities" aria-label={t("priorities")}>
        {findings.map((f, i) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={selected === i}
            aria-controls="rw-detail"
            className={selected === i ? "is-active" : undefined}
            onClick={() => setSelected(i)}
          >
            <span className="rw-opportunity-meta">
              <span className="rw-number" dir="ltr">{f.id}</span>
              <span className="rw-area-tag">{f.area}</span>
              <span className="rw-arrow" aria-hidden="true">↗</span>
            </span>
            <strong>{titles[i]}</strong>
            <span className="rw-selection">
              {i === 0 ? s("startHere") : s("readFinding")}
            </span>
          </button>
        ))}
      </nav>

      {/* Detailed finding panel with realistic visual evidence & before/after diffs */}
      <section id="rw-detail" className="rw-detail" aria-labelledby="rw-detail-title" aria-live="polite">
        <header className="rw-detail-header">
          <div className="rw-detail-badges">
            <span className="rw-finding-pill" dir="ltr">{finding.id}</span>
            <span className="rw-caption">{s("findingLabel")} 0{selected + 1} · {finding.area}</span>
          </div>
          <h4 id="rw-detail-title">{titles[selected]}</h4>
        </header>

        <div className="rw-detail-grid">
          {/* Left column: Observed, Why it matters, and Captured Evidence Artifact */}
          <div className="rw-reasoning">
            <dl>
              {(["observed", "why"] as const).map((key) => (
                <div key={key}>
                  <dt>{fields(key)}</dt>
                  <dd>{finding[key]}</dd>
                </div>
              ))}
            </dl>

            <div className="rw-evidence-box">
              <div className="rw-evidence-box__head">
                <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M2.5 4.5h11M2.5 8h7.5M2.5 11.5h5.5" strokeLinecap="round" />
                  <circle cx="12" cy="10.8" r="2.2" />
                </svg>
                <h5>{fields("evidence")}</h5>
              </div>
              <p className="rw-evidence-box__text">{finding.evidence}</p>

              {selected === 0 && (
                <div className="rw-captures" aria-hidden="true">
                  {["/services/office-interiors", "/services/workspace-design", "/services/fit-out", "/services/lighting"].map((path) => (
                    <span key={path} className="rw-url-chip" dir="ltr">
                      <i />
                      {path}
                    </span>
                  ))}
                </div>
              )}

              {selected === 1 && (
                <div className="rw-ai-captures" aria-hidden="true">
                  {[
                    { id: "chatgpt" as const, name: "ChatGPT", note: tr("Called residential-only", "מתואר כעיצוב מגורים בלבד") },
                    { id: "perplexity" as const, name: "Perplexity", note: tr("Cites 2 local rivals for offices", "מצטט 2 מתחרים למשרדים") },
                    { id: "google" as const, name: "Google AI", note: tr("Office work not mentioned", "תחום המשרדים לא מוזכר") },
                  ].map((engine) => (
                    <div key={engine.id} className="rw-ai-row">
                      <span className="rw-ai-row__who">
                        <ProviderMark id={engine.id} size={15} />
                        <b>{engine.name}</b>
                      </span>
                      <span>{engine.note}</span>
                    </div>
                  ))}
                </div>
              )}

              {selected === 2 && (
                <div className="rw-rival-matrix" aria-hidden="true">
                  <div className="rw-rival-row">
                    <b>Northfield Studio</b>
                    <span className="is-yes">✓ {tr("3-stage process shown", "תהליך ב־3 שלבים")}</span>
                  </div>
                  <div className="rw-rival-row">
                    <b>Harbor &amp; Pine</b>
                    <span className="is-yes">✓ {tr("Timeline + first call explained", "לוח זמנים ושיחה ראשונה")}</span>
                  </div>
                  <div className="rw-rival-row is-you">
                    <b>Example Studio</b>
                    <span className="is-no">✕ {tr("No process or next step", "ללא פירוט תהליך")}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right column: Visual Before/After comparison + Recommended Action */}
          <div className="rw-recommendation">
            <div className="rw-comparison">
              <div className="rw-comp-card rw-comp-card--before">
                <div className="rw-comp-head">
                  <span className="rw-caption">{s("today")}</span>
                  <span className="rw-comp-tag rw-comp-tag--before">{tr("Current friction", "חיכוך קיים")}</span>
                </div>
                <p className="rw-comp-quote">{preview.before}</p>
                {selected === 0 && (
                  <div className="rw-mini-ui rw-mini-ui--before" aria-hidden="true">
                    <div className="rw-mini-page">
                      <div><i /><i className="short" /></div>
                      <span className="rw-mini-empty">{tr("No CTA beside service", "אין קריאה לפעולה")}</span>
                    </div>
                    <div className="rw-mini-footer">
                      <span>{tr("About · Journal ·", "אודות · יומן ·")}</span> <b>{tr("Contact", "צור קשר")}</b>
                    </div>
                  </div>
                )}
                {selected === 1 && (
                  <div className="rw-mini-ui rw-mini-ui--before" aria-hidden="true">
                    <div className="rw-mini-chat">
                      <ProviderMark id="chatgpt" size={14} />
                      <span>“Example Studio … <em>{tr("focuses on residential", "מתמקד בעיצוב מגורים")}</em>.”</span>
                    </div>
                  </div>
                )}
                {selected === 2 && (
                  <div className="rw-mini-ui rw-mini-ui--before" aria-hidden="true">
                    <div className="rw-mini-blank">
                      <span>{tr("Service list only · No stages or timeline", "רשימת שירותים בלבד · ללא שלבים")}</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="rw-comp-card rw-comp-card--after">
                <div className="rw-comp-head">
                  <span className="rw-caption">{s("proposed")}</span>
                  <span className="rw-comp-tag rw-comp-tag--after">{tr("Recommended fix", "שיפור מוצע")}</span>
                </div>
                <p className="rw-comp-quote">{preview.after}</p>
                {selected === 0 && (
                  <div className="rw-mini-ui rw-mini-ui--after" aria-hidden="true">
                    <div className="rw-mini-page">
                      <div><i /><i className="short" /></div>
                      <span className="rw-mini-cta">{tr("Ask about office design →", "דברו איתנו על עיצוב משרד ←")}</span>
                    </div>
                  </div>
                )}
                {selected === 1 && (
                  <div className="rw-mini-ui rw-mini-ui--after" aria-hidden="true">
                    <div className="rw-mini-chat is-good">
                      <ProviderMark id="chatgpt" size={14} />
                      <span>“Example Studio {tr("designs", "מתמחה ב")} <b>{tr("offices for growing teams", "משרדים לצוותים צומחים")}</b>.”</span>
                    </div>
                  </div>
                )}
                {selected === 2 && (
                  <div className="rw-mini-ui rw-mini-ui--after" aria-hidden="true">
                    <div className="rw-mini-steps">
                      <span><b>01</b> {tr("Call", "שיחה")}</span>
                      <em>{he ? "←" : "→"}</em>
                      <span><b>02</b> {tr("Proposal", "הצעה")}</span>
                      <em>{he ? "←" : "→"}</em>
                      <span><b>03</b> {tr("Delivery", "מסירה")}</span>
                    </div>
                  </div>
                )}
                <span className="rw-proposal-note">{preview.note}</span>
              </div>
            </div>

            <div className="rw-next-action">
              <h5>
                <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10" />
                </svg>
                {fields("action")}
              </h5>
              <p>{finding.action}</p>
            </div>
          </div>
        </div>

        <div className="rw-validation">
          <span className="rw-validation-icon" aria-hidden="true">i</span>
          <div>
            <h5>{fields("uncertainty")}</h5>
            <p>{finding.uncertainty}</p>
          </div>
        </div>
      </section>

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
        <BrowserBar url={tSite("url")} />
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
        {t("headline")} <em>{t("headlineAccent")}</em>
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
