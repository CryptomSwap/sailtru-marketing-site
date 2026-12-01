"use client";

import { useId, useState } from "react";
import { useLocale } from "next-intl";
import { WorkspaceShell } from "./workspace-shell";
import "./sailtru-workspace.css";

const trends = [
  [61, 58, 61, 59, 63, 67, 71, 68, 67, 69, 68, 66, 68, 67, 68],
  [41, 40, 43, 41, 42, 47, 45, 47, 48, 47, 46, 45, 47, 46, 47],
  [17, 20, 20, 22, 21, 25, 24, 25, 26, 27, 28, 25, 27, 27, 28],
  [12, 12, 11, 13, 12, 14, 12, 13, 13, 14, 14, 13, 14, 15, 16],
];
const ink = ["#9226ef", "#09864a", "#2448e0", "#74809f"];

export function VisibilityWorkspace() {
  const he = useLocale() === "he";
  const tr = (en: string, iw: string) => (he ? iw : en);
  const gradient = useId();
  const [tab, setTab] = useState(1);
  const [model, setModel] = useState("All");
  const [week, setWeek] = useState(false);
  const [compare, setCompare] = useState(true);
  const [point, setPoint] = useState(10);
  const [row, setRow] = useState(0);

  const your = tr("Your company", "החברה שלכם");
  const rival = tr("Competitor", "מתחרה");
  const labels = [`${rival} A`, `${rival} B`, your, `${rival} C`];
  const tabs = he
    ? ["סקירה", "תשובות AI", "חיפוש Google", "מתחרים"]
    : ["Overview", "AI answers", "Google search", "Competitors"];
  const metric = [
    tr("Overall visibility", "נראות כוללת"),
    tr("Mention rate", "שיעור אזכורים"),
    tr("Search visibility", "נראות בחיפוש"),
    tr("Share of answers", "נתח תשובות"),
  ][tab];
  const questions = he
    ? ["אילו ספקים כדאי לבדוק?", "איך החלופות משתוות?", "מי מפרסם תוצאות של לקוחות?"]
    : ["Which providers should I shortlist?", "How do the alternatives compare?", "Which provider publishes customer results?"];
  const answers = he
    ? [
        "ומתחרה B מפרסמים תוצאות של לקוחות שאפשר להשוות.",
        "מוזכרת לצד החלופות בזכות עמוד ההשוואה שלה.",
        "מציגה תוצאות מדידות בסיפור לקוח.",
      ]
    : [
        "and Competitor B publish customer results that buyers can compare.",
        "appears alongside the alternatives through its comparison page.",
        "publishes measurable outcomes in a customer case study.",
      ];
  const actions = he
    ? [
        "הוסיפו תוצאה מדידה לעמוד ההשוואה.",
        "עדכנו את ההשוואה כאשר ההצעה משתנה.",
        "קשרו לסיפור הלקוח מעמוד השירות.",
      ]
    : [
        "Add a quantified customer result to your comparison page.",
        "Update the comparison when your offer changes.",
        "Link the case study from your service page.",
      ];

  const provider = model === "All" ? "ChatGPT" : model;
  const series = trends.map((values) =>
    values
      .slice(week ? -7 : 0)
      .map((value) => value + [3, 0, 6, -2][tab] + (model === "Gemini" ? 3 : model === "ChatGPT" ? 1 : 0))
  );
  const last = series[0].length - 1;
  const current = Math.min(point, last);
  const date = (i: number) =>
    tr("Mar ", "מרץ ") + (week ? 23 + i : [1, 3, 5, 7, 9, 11, 14, 16, 18, 20, 22, 24, 26, 28, 29][i]);
  const x = (i: number) => 37 + (790 * i) / last;
  const y = (v: number) => 165 - v * 1.91;

  return (
    <WorkspaceShell
      activeRail="analysis"
      moduleLabel={tr("Website Analysis", "ניתוח אתרים")}
      title={tr("AI visibility", "נראות ב-AI")}
      ariaLabel={tr("Sample visibility workspace", "סביבת נראות לדוגמה")}
      statusLabel={tr("Live tracking", "מעקב פעיל")}
    >
      <div className="sw-tools">
        <nav aria-label={tr("Analysis views", "תצוגות ניתוח")}>
          {tabs.map((name, i) => (
            <button key={name} type="button" onClick={() => setTab(i)} aria-pressed={tab === i}>
              {name}
            </button>
          ))}
        </nav>
        <select aria-label={tr("Model", "מודל")} value={model} onChange={(e) => setModel(e.target.value)}>
          <option value="All">{tr("All models", "כל המודלים")}</option>
          <option>ChatGPT</option>
          <option>Gemini</option>
        </select>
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
      </div>

      <div className="sw-metric">
        <b>{metric}</b>
        <strong>{series[2][last]}%</strong>
        <span className="sw-metric__delta">↗ +{week ? 2 : 6} pp</span>
        <small>{week ? tr("vs. previous 7 days", "לעומת 7 הימים הקודמים") : tr("vs. previous 30 days", "לעומת 30 הימים הקודמים")}</small>
        <button type="button" className="sw-metric__action" aria-pressed={compare} onClick={() => setCompare(!compare)}>
          {tr("Compare", "השוואה")} · {compare ? tr("Competitors", "מתחרים") : your} ⌄
        </button>
      </div>

      <div className="vw-chart" dir="ltr">
        <svg viewBox="0 0 945 191" role="img" aria-label={`${metric} · ${your} ${series[2][current]}%`}>
          <defs>
            <linearGradient id={gradient} x2="0" y2="1">
              <stop stopColor="#4f67ff" stopOpacity=".16" />
              <stop offset="1" stopColor="#4f67ff" stopOpacity="0" />
            </linearGradient>
          </defs>
          {Array.from({ length: 9 }, (_, i) => (
            <g key={i}>
              <path d={`M37 ${y(i * 10)}H827`} className="vw-grid" />
              <text x="30" y={y(i * 10) + 4} textAnchor="end">
                {i * 10}%
              </text>
            </g>
          ))}
          {[0, 0.25, 0.5, 0.75, 1].map((f, i) => (
            <g key={f}>
              <path d={`M${37 + 790 * f} 12v153`} className="vw-grid" />
              <text x={37 + 790 * f} y="184" textAnchor="middle">
                {week ? date(Math.round(f * last)) : `${tr("Mar ", "מרץ ")}${1 + 7 * i}`}
              </text>
            </g>
          ))}
          {series.map((values, k) => {
            if (!compare && k !== 2) return null;
            const line = values.map((v, i) => `${i === 0 ? "M" : "L"}${x(i)} ${y(v)}`).join(" ");
            return (
              <g key={k} fill={ink[k]}>
                {k === 2 && <path d={`${line}V165H37Z`} fill={`url(#${gradient})`} />}
                <path key={`${tab}-${model}-${week}`} className="vw-trace" pathLength="1" d={line} fill="none" stroke={ink[k]} strokeWidth="1.8" />
                {values.map((v, i) => (
                  <circle key={i} cx={x(i)} cy={y(v)} r={i === last ? 4.5 : 3.1} stroke="white" strokeWidth="1.2" />
                ))}
                <text x="836" y={y(values[last]) + 4} className="vw-series-label" fill={ink[k]}>
                  {labels[k]}&#8194;{values[last]}%
                </text>
              </g>
            );
          })}
          <path d={`M${x(current)} 12v153`} stroke="#2448e0" strokeDasharray="3 2" />
          <circle cx={x(current)} cy={y(series[2][current])} r="5" fill="#2448e0" stroke="white" strokeWidth="1.5" />
          {series[2].map((_, i) => (
            <rect
              key={i}
              x={x(i) - 14}
              y="12"
              width={Math.max(28, 790 / last)}
              height="154"
              fill="transparent"
              onPointerEnter={() => setPoint(i)}
              onClick={() => setPoint(i)}
            />
          ))}
        </svg>
        <button
          type="button"
          className="vw-tip"
          style={{ left: `${Math.min(76, Math.max(12, x(current) / 9.45))}%` }}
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
            {series[2][current]} {tr("of 100", "מתוך 100")} {tab === 2 ? tr("searches", "חיפושים") : tr("answers", "תשובות")}
          </b>
          <em>{tr("Explore answers", "לתשובות")} →</em>
        </button>
      </div>

      <section className="sw-evidence">
        <header>
          <strong>{tr("Answers behind this point", "התשובות מאחורי הנקודה")}</strong>
          <span>{date(current)}</span>
        </header>
        <div className="sw-split">
          <div className="sw-list">
            <div className="sw-columns">
              <b>{tr("Buyer question", "שאלת לקוח")}</b>
              <b>{tr("Provider", "ספק")}</b>
              <b>{tr("Status", "מצב")}</b>
            </div>
            {questions.map((q, i) => (
              <button type="button" className="sw-row" key={q} aria-pressed={row === i} onClick={() => setRow(i)}>
                <b>{q}</b>
                <span>◎&#8194;{provider}</span>
                <small className={`sw-badge ${i === 0 ? "sw-badge--warn" : "sw-badge--ok"}`}>
                  {i === 0 ? tr("Absent", "חסר") : tr("✓ Mentioned", "✓ הוזכר")}
                </small>
              </button>
            ))}
          </div>
          <article className="sw-proof" key={`${row}-${model}`}>
            <span className="sw-proof__eyebrow">
              ◎&#8194;{tr("Sample answer", "תשובה לדוגמה")}&#8194;·&#8194;{provider}
            </span>
            <blockquote>
              “<mark>{row === 0 ? labels[0] : your}</mark> {answers[row]}” <sup>[1]</sup>
            </blockquote>
            <div className="sw-source">
              {tr("Source", "מקור")}&#8194;[1]{" "}
              <u>
                {row === 0 ? labels[0] : your} / {row === 1 ? tr("Comparison", "השוואה") : tr("Customer results", "תוצאות לקוחות")}
              </u>
            </div>
            <footer className="sw-action-bar">
              <b>✦&#8194;{tr("Next action", "הצעד הבא")}</b>
              <span>{actions[row]}</span>
            </footer>
          </article>
        </div>
      </section>
    </WorkspaceShell>
  );
}
