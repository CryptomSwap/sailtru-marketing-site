"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLocale } from "next-intl";
import { EASE_SILK, SPRING_INDICATOR } from "@/components/ui/motion-primitives";
import { WorkspaceShell } from "./workspace-shell";
import {
  BrandMark,
  ChevronDownIcon,
  LinkIcon,
  SparkleIcon,
  TrendUpIcon,
  type BrandKey,
} from "./workspace-icons";
import "./sailtru-workspace.css";

const trends = [
  [61, 58, 61, 59, 63, 67, 71, 68, 67, 69, 68, 66, 68, 67, 68],
  [41, 40, 43, 41, 42, 47, 45, 47, 48, 47, 46, 45, 47, 46, 47],
  [17, 20, 20, 22, 21, 25, 24, 25, 26, 27, 28, 25, 27, 27, 28],
  [12, 12, 11, 13, 12, 14, 12, 13, 13, 14, 14, 13, 14, 15, 16],
];
const ink = ["#8b5cf6", "#10b981", "#2448e0", "#94a3b8"];

/** Smooth cubic Bezier path through data points (Catmull-Rom style tension). */
function smoothPath(points: [number, number][]): string {
  if (points.length < 2) return "";
  let d = `M${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
    const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
    const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
    const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

export function VisibilityWorkspace() {
  const he = useLocale() === "he";
  const tr = (en: string, iw: string) => (he ? iw : en);
  const gradient = useId();
  const [tab, setTab] = useState(1);
  const [model, setModel] = useState<"All" | "ChatGPT" | "Gemini" | "Perplexity">("All");
  const [week, setWeek] = useState(false);
  const [compare, setCompare] = useState(true);
  const [point, setPoint] = useState(10);
  const [row, setRow] = useState(0);

  const your = tr("Northline", "Northline");
  const rival = tr("Comp", "מתחרה");
  const labels = [`${rival} A`, `${rival} B`, your, `${rival} C`];
  const tabs = he
    ? ["סקירה", "מנועי תשובות", "חיפוש בגוגל", "מתחרים"]
    : ["Overview", "Answer Engines", "Google Search", "Competitors"];
  const metric = [
    tr("Visibility Score", "ציון נראות"),
    tr("Mention Rate", "שיעור אזכורים"),
    tr("Google Visibility", "נראות בגוגל"),
    tr("Share of Voice", "נתח נוכחות"),
  ][tab];

  const rows: { question: string; provider: string; brand: BrandKey; missing: boolean; answer: string; action: string; sourcePath: string }[] = he
    ? [
        {
          question: "אילו ספקים כדאי לבדוק?",
          provider: model === "All" ? "ChatGPT" : model,
          brand: model === "Gemini" ? "google" : model === "Perplexity" ? "perplexity" : "chatgpt",
          missing: true,
          answer: "ומתחרה B מפרסמים תוצאות של לקוחות שאפשר להשוות.",
          action: "הוסיפו תוצאה מדידה לעמוד ההשוואה כדי לזכות בציטוט.",
          sourcePath: "תוצאות לקוחות",
        },
        {
          question: "איך החלופות משתוות?",
          provider: model === "All" ? "Perplexity" : model,
          brand: model === "Gemini" ? "google" : model === "ChatGPT" ? "chatgpt" : "perplexity",
          missing: false,
          answer: "מוזכרת לצד החלופות בזכות עמוד ההשוואה שלה.",
          action: "עדכנו את עמוד ההשוואה כשההצעה מתעדכנת כדי למנוע שחיקת ציטוטים.",
          sourcePath: "השוואה",
        },
        {
          question: "מי מפרסם תוצאות של לקוחות?",
          provider: model === "All" ? "Gemini" : model,
          brand: model === "ChatGPT" ? "chatgpt" : model === "Perplexity" ? "perplexity" : "google",
          missing: false,
          answer: "מציגה תוצאות מדידות בסיפור לקוח.",
          action: "קשרו לסיפור הלקוח מעמוד השירות כדי לחזק סמכות מקור.",
          sourcePath: "תוצאות לקוחות",
        },
      ]
    : [
        {
          question: "Which providers should I shortlist?",
          provider: model === "All" ? "ChatGPT" : model,
          brand: model === "Gemini" ? "google" : model === "Perplexity" ? "perplexity" : "chatgpt",
          missing: true,
          answer: "and Comp B publish customer results that buyers can compare.",
          action: "Add a quantified customer result to your comparison page to win the citation.",
          sourcePath: "Customer results",
        },
        {
          question: "How do the alternatives compare?",
          provider: model === "All" ? "Perplexity" : model,
          brand: model === "Gemini" ? "google" : model === "ChatGPT" ? "chatgpt" : "perplexity",
          missing: false,
          answer: "appears alongside the alternatives through its comparison page.",
          action: "Refresh the comparison page when offers change to prevent citation decay.",
          sourcePath: "Comparison",
        },
        {
          question: "Which provider publishes customer results?",
          provider: model === "All" ? "Gemini" : model,
          brand: model === "ChatGPT" ? "chatgpt" : model === "Perplexity" ? "perplexity" : "google",
          missing: false,
          answer: "publishes measurable outcomes in a customer case study.",
          action: "Link the case study from your service page to strengthen source authority.",
          sourcePath: "Customer results",
        },
      ];

  const activeRow = rows[row];
  const series = trends.map((values) =>
    values
      .slice(week ? -7 : 0)
      .map(
        (value) =>
          value +
          [3, 0, 6, -2][tab] +
          (model === "Gemini" ? 3 : model === "ChatGPT" ? 1 : model === "Perplexity" ? 2 : 0)
      )
  );
  const last = series[0].length - 1;
  const current = Math.min(point, last);
  const date = (i: number) =>
    tr("Mar ", "מרץ ") + (week ? 23 + i : [1, 3, 5, 7, 9, 11, 14, 16, 18, 20, 22, 24, 26, 28, 29][i]);
  const x = (i: number) => 38 + (852 * i) / last;
  const y = (v: number) => 216 - v * 2.48;

  return (
    <WorkspaceShell
      activeRail="analysis"
      moduleLabel={tr("AI Visibility & AEO", "נראות AI ו-AEO")}
      title={tr("AI Visibility", "נראות ב-AI")}
      ariaLabel={tr("Sample AI visibility and AEO workspace", "סביבת נראות AI ו-AEO לדוגמה")}
      statusLabel={tr("Live tracking", "מעקב פעיל")}
      headerActions={
        <>
          <span className="sw-select-wrap">
            <select
              aria-label={tr("Answer Engine", "מנוע תשובות")}
              value={model}
              onChange={(e) => setModel(e.target.value as typeof model)}
            >
              <option value="All">{tr("All engines", "כל המנועים")}</option>
              <option value="ChatGPT">ChatGPT</option>
              <option value="Gemini">Gemini</option>
              <option value="Perplexity">Perplexity</option>
            </select>
            <ChevronDownIcon className="sw-select-wrap__chev" />
          </span>
          <span className="sw-select-wrap">
            <select
              aria-label={tr("Date range", "טווח תאריכים")}
              value={week ? "7" : "30"}
              onChange={(e) => {
                setWeek(e.target.value === "7");
                setPoint(e.target.value === "7" ? 3 : 10);
              }}
            >
              <option value="30">{tr("Last 30 days", "30 ימים אחרונים")}</option>
              <option value="7">{tr("Last 7 days", "7 ימים אחרונים")}</option>
            </select>
            <ChevronDownIcon className="sw-select-wrap__chev" />
          </span>
        </>
      }
    >
      <div className="sw-tools">
        <nav aria-label={tr("AEO views", "תצוגות AEO")}>
          {tabs.map((name, i) => (
            <button key={name} type="button" onClick={() => setTab(i)} aria-pressed={tab === i}>
              {name}
              {tab === i ? (
                <motion.span
                  layoutId="vw-tab-indicator"
                  className="sw-tools__tab-indicator"
                  transition={SPRING_INDICATOR}
                  aria-hidden="true"
                />
              ) : null}
            </button>
          ))}
        </nav>
        <div className="sw-tools__right">
          <button
            type="button"
            className={`sw-chip-btn${compare ? " sw-chip-btn--active" : ""}`}
            aria-pressed={compare}
            onClick={() => setCompare(!compare)}
          >
            {compare ? tr("Comparing 3 rivals", "השוואה ל־3 מתחרים") : tr("Only Northline", "רק Northline")}
            <ChevronDownIcon className="sw-ico-xs" />
          </button>
        </div>
      </div>

      <div className="sw-card">
        <div className="sw-card-kpi">
          <div className="sw-card-kpi__left">
            <span className="sw-card-kpi__label">{metric}</span>
            <strong className="sw-card-kpi__value">{series[2][last]}%</strong>
            <span className="sw-delta-pill">
              <TrendUpIcon className="sw-ico-xs" />
              +{week ? 2 : 6} pp
            </span>
            <span className="sw-card-kpi__sub">
              {week ? tr("vs. prev 7d", "לעומת 7 ימים") : tr("vs. prev 30d", "לעומת 30 ימים")}
            </span>
          </div>

          <div className="vw-legend" aria-hidden="true">
            {series.map((values, k) => {
              if (!compare && k !== 2) return null;
              return (
                <span className="vw-legend__item" key={labels[k]}>
                  <i style={{ background: ink[k] }} />
                  {labels[k]} <b>{values[last]}%</b>
                </span>
              );
            })}
          </div>
        </div>

        <div className="vw-chart" dir="ltr">
          <svg viewBox="0 0 915 246" role="img" aria-label={`${metric} · ${your} ${series[2][current]}%`}>
            <defs>
              <linearGradient id={gradient} x2="0" y2="1">
                <stop stopColor="#2448e0" stopOpacity=".16" />
                <stop offset="1" stopColor="#2448e0" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[0, 20, 40, 60, 80].map((v) => (
              <g key={v}>
                <path d={`M38 ${y(v)}H890`} className="vw-grid" />
                <text x="30" y={y(v) + 4} textAnchor="end">
                  {v}%
                </text>
              </g>
            ))}
            {[0, 0.25, 0.5, 0.75, 1].map((f, i) => (
              <text key={f} x={38 + 852 * f} y="236" textAnchor="middle">
                {week ? date(Math.round(f * last)) : `${tr("Mar ", "מרץ ")}${1 + 7 * i}`}
              </text>
            ))}
            {series.map((values, k) => {
              if (!compare && k !== 2) return null;
              const pts: [number, number][] = values.map((v, i) => [x(i), y(v)]);
              const line = smoothPath(pts);
              const isYou = k === 2;
              return (
                <g key={k}>
                  {isYou && <path d={`${line} L${x(last)} 216 L38 216 Z`} fill={`url(#${gradient})`} />}
                  <path
                    key={`${tab}-${model}-${week}`}
                    className="vw-trace"
                    pathLength="1"
                    d={line}
                    fill="none"
                    stroke={ink[k]}
                    strokeWidth={isYou ? "2.6" : "1.75"}
                    strokeOpacity={isYou ? 1 : 0.78}
                    strokeLinecap="round"
                  />
                  <circle
                    cx={x(last)}
                    cy={y(values[last])}
                    r={isYou ? 4.8 : 3.4}
                    fill={ink[k]}
                    stroke="#ffffff"
                    strokeWidth="1.6"
                  />
                </g>
              );
            })}
            <path
              d="M0 14v202"
              className="vw-crosshair-line"
              style={{ transform: `translateX(${x(current)}px)` }}
              stroke="#2448e0"
              strokeOpacity="0.4"
              strokeDasharray="3 3"
            />
            <circle
              cx="0"
              cy="0"
              r="9.5"
              className="vw-crosshair-halo"
              style={{ transform: `translate(${x(current)}px, ${y(series[2][current])}px)` }}
              fill="#2448e0"
              fillOpacity="0.14"
            />
            <circle
              cx="0"
              cy="0"
              r="5"
              className="vw-crosshair-dot"
              style={{ transform: `translate(${x(current)}px, ${y(series[2][current])}px)` }}
              fill="#2448e0"
              stroke="#ffffff"
              strokeWidth="2"
            />
            {series[2].map((_, i) => (
              <rect
                key={i}
                x={x(i) - 18}
                y="12"
                width={Math.max(36, 852 / last)}
                height="210"
                fill="transparent"
                onPointerEnter={() => setPoint(i)}
                onClick={() => setPoint(i)}
              />
            ))}
          </svg>
          <button
            type="button"
            className="vw-tip"
            style={{ left: `${Math.min(78, Math.max(14, x(current) / 9.15))}%` }}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                e.preventDefault();
                setPoint(Math.max(0, Math.min(last, current + (e.key === "ArrowRight" ? 1 : -1))));
              }
            }}
            onClick={(e) => e.currentTarget.closest("section")?.querySelector<HTMLButtonElement>(".sw-row")?.focus()}
          >
            <small>
              {date(current)} · {your}
            </small>
            <b>
              {series[2][current]} {tr("of 100", "מתוך 100")} {tab === 2 ? tr("searches", "חיפושים") : tr("prompts", "פרומפטים")}
            </b>
            <em>{tr("Inspect citations", "לציטוטים")} →</em>
          </button>
        </div>

        <footer className="sw-card-foot">
          <span>
            <BrandMark name="google" size={12} />
            {tr("Top engine", "מנוע מוביל")}: <b>Gemini ({series[2][last] + 3}%)</b>
          </span>
          <span>
            {tr("Tracked prompts", "פרומפטים במעקב")}: <b>120</b>
          </span>
          <span>
            {tr("New citations", "ציטוטים חדשים")}: <b>+{week ? 4 : 14}</b>
          </span>
        </footer>
      </div>

      <section className="sw-evidence">
        <header>
          <strong>{tr("Prompt & citation evidence", "ראיות מפרומפטים וציטוטים")}</strong>
          <span className="sw-evidence__pill">{date(current)}</span>
        </header>
        <div className="sw-split">
          <div className="sw-list">
            <div className="sw-columns">
              <b>{tr("Tracked prompt", "פרומפט במעקב")}</b>
              <b>{tr("Answer Engine", "מנוע תשובות")}</b>
              <b>{tr("Status", "מצב")}</b>
            </div>
            {rows.map((item, i) => (
              <button type="button" className="sw-row" key={item.question} aria-pressed={row === i} onClick={() => setRow(i)}>
                <span className="sw-row__title">{item.question}</span>
                <span className="sw-row__meta">
                  <BrandMark name={item.brand} size={13} />
                  {item.provider}
                </span>
                <small className={`sw-badge ${item.missing ? "sw-badge--warn" : "sw-badge--ok"}`}>
                  {item.missing ? tr("Not cited", "לא צוטט") : tr("Cited", "צוטט")}
                </small>
              </button>
            ))}
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.article
              className="sw-proof"
              key={`${row}-${model}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.24, ease: EASE_SILK }}
            >
              <span className="sw-proof__eyebrow">
                <BrandMark name={activeRow.brand} size={13} />
                {tr("Sample response", "תשובה לדוגמה")} · {activeRow.provider}
              </span>
              <blockquote>
                “<mark>{activeRow.missing ? labels[0] : your}</mark> {activeRow.answer}” <sup>[1]</sup>
              </blockquote>
              <div className="sw-source">
                <LinkIcon className="sw-ico-xs" />
                <span>[1]</span>
                <u>
                  {activeRow.missing ? labels[0] : your} / {activeRow.sourcePath}
                </u>
              </div>
              <footer className="sw-action-bar">
                <span className="sw-action-bar__tag">
                  <SparkleIcon className="sw-ico-xs" />
                  {tr("Prioritized action", "פעולה מומלצת")}
                </span>
                <span className="sw-action-bar__text">{activeRow.action}</span>
              </footer>
            </motion.article>
          </AnimatePresence>
        </div>
      </section>
    </WorkspaceShell>
  );
}
