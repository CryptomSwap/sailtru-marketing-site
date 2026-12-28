"use client";

import { useId, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Chapter } from "./story-model";

import { SiteBrandLockup } from "@/components/brand/site-brand-lockup";
import { ProviderMark } from "./artifacts";

const EXAMPLES = ["exampleA", "exampleB"] as const;
export type Example = (typeof EXAMPLES)[number];

// A single illustrative dataset follows the buyer across all three demos.
// Counts represent distinct questions, not a ranking or a live provider test.
const examples = {
  exampleA: [
    { name: "Daycrew", mentions: 4, citations: 2 },
    { name: "RotaNest", mentions: 19, citations: 12 },
    { name: "Teamroster", mentions: 14, citations: 8 }
  ],
  exampleB: [
    { name: "Forma", mentions: 6, citations: 1 },
    { name: "Northfield", mentions: 16, citations: 10 },
    { name: "Harbor & Pine", mentions: 12, citations: 7 }
  ]
};

function Options<T extends string>({ choices, value, onChange, label }: {
  choices: readonly T[];
  value: T;
  onChange: (choice: T) => void;
  label: string;
}) {
  const t = useTranslations("harbor.journey");
  return (
    <div role="group" aria-label={label} className="hj-options">
      {choices.map((choice) => (
        <button type="button" key={choice} aria-pressed={value === choice} onClick={() => onChange(choice)}>
          {t(String(choice))}
        </button>
      ))}
    </div>
  );
}

function Finding({ title, children }: { title: string; children: string }) {
  return (
    <div className="hj-finding">
      <b><span aria-hidden />{title}</b>
      <p>{children}</p>
    </div>
  );
}

const prompts = [
  { id: "question", reply: "reply", provider: "chatgpt", name: "ChatGPT", status: "missing", detail: "miss" },
  { id: "comparison", reply: "compReply", provider: "perplexity", name: "Perplexity", status: "mentioned", detail: "compDetail" },
  { id: "guide", reply: "guideReply", provider: "google", name: "Google AI", status: "cited", detail: "guideDetail" }
] as const;

type Selection = { example: Example; question: number; onQuestion: (next: number) => void };

function Answer({ example, question, onQuestion }: Selection) {
  const t = useTranslations("harbor.journey");
  const prompt = prompts[question];
  const brands = examples[example].filter((_, i) => {
    if (prompt.status === "missing") return i !== 0;
    if (prompt.status === "cited") return i === 0;
    return example === "exampleA" || i < 2;
  });
  return (
    <div className="hj-answer">
      <div className="hj-heading">
        <h3>{t("app.tracked")}</h3>
        <div className="hj-pager">
          <button type="button" aria-label={t("app.prev")} onClick={() => onQuestion((question + prompts.length - 1) % prompts.length)}>←</button>
          <bdi dir="ltr">{question + 1} / {prompts.length}</bdi>
          <button type="button" aria-label={t("app.next")} onClick={() => onQuestion((question + 1) % prompts.length)}>→</button>
        </div>
      </div>
      <div aria-live="polite" key={prompt.id}>
        <p className="hj-question">{t(`${example}.${prompt.id}`)}</p>
        <div className="hj-reply">
          <b><ProviderMark id={prompt.provider} size={18} />{prompt.name}
            <span className="hj-status" data-status={prompt.status}>{t(`app.${prompt.status}`)}</span>
          </b>
          <p>{t(`${example}.${prompt.reply}`)}</p>
        </div>
        <dl className="hj-attribution">
          <div><dt>{t("app.brands")}</dt>
            <dd>{brands.map(brand => <bdi key={brand.name}>{brand.name}</bdi>)}</dd>
          </div>
          <div><dt>{t("app.citation")}</dt>
            <dd>{prompt.status === "mentioned" ? t("app.noSource") :
              t(`${example}.${prompt.status === "missing" ? "rivalSource" : "ownSource"}`)}</dd>
          </div>
        </dl>
        <Finding title={t(question === 0 ? "absent" : "finding")}>{t(`${example}.${prompt.detail}`)}</Finding>
      </div>
    </div>
  );
}

const metrics = ["mentions", "citations", "pages"] as const;

function Evidence({ example }: { example: Example }) {
  const t = useTranslations("harbor.journey");
  const [metric, setMetric] = useState<(typeof metrics)[number]>("mentions");
  return (
    <>
      <div className="hj-heading"><h3>{t("app.competitors")}</h3></div>
      <Options choices={metrics} label={t("compare")} value={metric} onChange={setMetric} />
      <div aria-live="polite">
        {metric === "pages" ? (
          <div className="hj-sources">
            <b>{t("beforeSite")} · <bdi>{examples[example][0].name}</bdi></b>
            <p>{t(`${example}.oldSource`)}</p>
            <b>{t("afterSite")}</b>
            <p>{t(`${example}.newSource`)}</p>
          </div>
        ) : (
          <div className="hj-chart">
            <b>{t("tested")}</b>
            {examples[example].map((brand, index) => (
              <div className="hj-row" key={brand.name} data-own={index === 0}>
                <bdi>{brand.name}</bdi>
                <span aria-hidden><i style={{ width: `${brand[metric] / 30 * 100}%` }} /></span>
                <strong dir="ltr">{brand[metric]}/30</strong>
              </div>
            ))}
            <p>{t(metric === "mentions" ? "mentionHint" : "citeHint")}</p>
          </div>
        )}
        <Finding title={`F01 · ${t("finding")}`}>{t(`${example}.${metric === "pages" ? "reason" : metric === "citations" ? "source" : "finding"}`)}</Finding>
      </div>
    </>
  );
}

function PagePreview({ example, updated }: { example: Example; updated: boolean }) {
  const t = useTranslations("harbor.journey");
  const software = example === "exampleA";
  return (
    <div className={`hj-site ${software ? "hj-app" : "hj-studio"}${updated ? " is-new" : ""}`}>
      <div className="hj-brand" dir="ltr"><i />{examples[example][0].name}<span>☰</span></div>
      <div className="hj-site-body">
        <div>
          <strong>{t(`${example}.${updated ? "newTitle" : "oldTitle"}`)}</strong>
          <p>{t(`${example}.${updated ? "newCopy" : "oldCopy"}`)}</p>
          <b>{t(`${example}.${updated ? "newButton" : "oldButton"}`)} <span>↗</span></b>
        </div>
        {software && <div className="hj-calendar" aria-hidden>
          <div className="hj-schedule">{Array.from({ length: 15 }, (_, i) => <i key={i}/>)}</div>
          {updated && <div className="hj-swap">
            <strong>{t("exampleA.feature")}</strong>
            <span>{t("exampleA.line")}</span>
            <b>✓ {t("exampleA.status")}</b>
          </div>}
        </div>}
      </div>
    </div>
  );
}

const changes = ["site", "search", "action"] as const;
const changeCopy = { site: "pageChange", search: "seoChange", action: "conversionChange" } as const;

function Implementation({ example, delivered }: { example: Example; delivered: boolean }) {
  const t = useTranslations("harbor.journey");
  const [change, setChange] = useState<(typeof changes)[number]>("site");
  const [manual, setManual] = useState<number | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  // The refit reveals the new site once. A manual choice always wins, even on reverse scroll.
  const reveal = manual ?? (delivered ? 100 : 0);
  function scrub(event: PointerEvent<HTMLDivElement>) {
    const target = event.currentTarget;
    const rect = target.getBoundingClientRect();
    const x = target.matches(":dir(rtl)") ? rect.right - event.clientX : event.clientX - rect.left;
    setManual(Math.round(100 * Math.min(1, Math.max(0, x / rect.width))));
  }
  return (
    <>
      <div className="hj-heading"><h3>{t("app.changes")}</h3><span className="hj-path" dir="ltr">{example === "exampleA" ? "/features/shift-swaps" : "/projects/office-remodel"}</span></div>
      <div className="hj-compare" style={{ "--reveal": reveal + "%" } as CSSProperties}>
        <div className="hj-preview" aria-hidden
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            touchStart.current = event.pointerType === "touch" ? { x: event.clientX, y: event.clientY } : null;
            if (!touchStart.current) scrub(event);
          }}
          onPointerMove={(event) => {
            if (!event.isPrimary || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
            // Let an ordinary vertical swipe pass without changing the comparison.
            const origin = touchStart.current;
            if (origin && Math.abs(event.clientX - origin.x) <= Math.max(6, Math.abs(event.clientY - origin.y))) return;
            touchStart.current = null;
            scrub(event);
          }}>
          <PagePreview example={example} updated={false} />
          <PagePreview example={example} updated />
          <span className="hj-edge" hidden={reveal === 100 || reveal === 0}/>
        </div>
        <div className="hj-slider">
          <button type="button" aria-pressed={reveal === 0} onClick={() => setManual(0)}>{t("before")}</button>
          <input type="range" aria-label={t("slider")} min="0" max="100" value={reveal}
            aria-valuetext={`${reveal}% ${t("after")}`} onChange={(e) => setManual(e.currentTarget.valueAsNumber)} />
          <button type="button" aria-pressed={reveal === 100} onClick={() => setManual(100)}>{t("after")}</button>
        </div>
        <span className="sr-only">{t(`${example}.oldCopy`)} {t(`${example}.newCopy`)}</span>
      </div>
      <Options choices={changes} value={change} label={t("changes")} onChange={setChange} />
      <p className="hj-change" aria-live="polite">{t(`${example}.${changeCopy[change]}`)}</p>
    </>
  );
}

function Outcome() {
  const t = useTranslations("harbor.journey");
  const work = useTranslations("workPage");
  const [client] = work.raw("testimonials") as { quote: string; attribution: string }[];
  return (
    <div className="hj-outcome">
      <div className="hj-client"><span className="hj-record" aria-hidden/><strong>{client.attribution}</strong></div>
      <div className="hj-results">
        <div><strong dir="ltr">+275%</strong>{t("traffic")}</div>
        <div><strong dir="ltr">~10×</strong>{t("sales")}</div>
      </div>
      <blockquote>“{client.quote}”</blockquote>
      <p>{t("source")}</p>
      <Link href="/work" data-conversion="work">{t("proof")} <span aria-hidden>↗</span></Link>
    </div>
  );
}

// Each six-week series ends at the comparison view’s latest count.
const history = {
  exampleA: {
    mentions: [[7, 5, 8, 6, 7], [12, 16, 15, 18, 16], [9, 8, 11, 10, 13]],
    citations: [[2, 1, 4, 3, 4], [6, 9, 8, 10, 9], [5, 3, 6, 5, 7]]
  },
  exampleB: {
    mentions: [[4, 7, 4, 8, 5], [11, 14, 12, 17, 14], [10, 8, 11, 9, 10]],
    citations: [[1, 3, 2, 4, 2], [6, 8, 7, 9, 8], [4, 3, 6, 4, 5]]
  }
};

function Visibility({ example, onQuestion }: Selection) {
  const t = useTranslations("harbor.journey");
  const [week, setWeek] = useState(5);
  const [metric, setMetric] = useState<"mentions" | "citations">("mentions");
  const fill = useId();
  const rows = examples[example].map((brand, i) => {
    const values = [...history[example][metric][i], brand[metric]];
    return { ...brand, values, line: values.map((v, w) => `${w * 100},${200 - v * 10}`).join(" ") };
  });
  return (
    <div className="hj-visibility">
      <div className="hj-heading">
        <h3>{t("app.overview")}</h3>
        <Options choices={["mentions", "citations"] as const} label={t("compare")} value={metric} onChange={setMetric} />
      </div>
      <div className="hj-chart-title">{t("tested")}<span>{t("app.week", { n: week + 1 })}</span></div>
      <div className="hj-legend">
        {rows.map((row, i) => (
          <div key={row.name} data-series={i}>
            <bdi>{row.name}</bdi>
            <strong><bdi dir="ltr">{row.values[week]}<small>/30</small></bdi></strong>
          </div>
        ))}
      </div>
      <div className="hj-plot" dir="ltr">
        {[0, 5, 10, 15, 20].map(n => <span key={n} aria-hidden style={{ bottom: n * 5 + "%" }}>{n}</span>)}
        <svg viewBox="0 0 500 200" preserveAspectRatio="none" aria-hidden>
          <defs><linearGradient id={fill} x1="0" x2="0" y1="0" y2="1">
            <stop stopColor="#779dff" stopOpacity=".32" />
            <stop offset="1" stopColor="#779dff" stopOpacity="0" />
          </linearGradient></defs>
          <polygon fill={`url(#${fill})`} points={`0,200 ${rows[0].line} 500,200`} />
          {rows.map((row, i) => <polyline key={row.name} data-series={i} points={row.line} fill="none"
            stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />)}
        </svg>
        <div className="hj-cursor" style={{ left: week * 20 + "%" }} aria-hidden>
          {rows.map((row, i) => <i key={row.name} data-series={i} style={{ bottom: row.values[week] * 5 + "%" }} />)}
        </div>
        <div className="hj-weeks" role="group" aria-label={t(metric)}>
          {rows[0].values.map((_, w) => (
            <button type="button" key={w} aria-pressed={w === week}
              aria-label={t("app.week", { n: w + 1 }) + ". " + rows.map(r => r.name + " " + r.values[w] + "/30").join(", ")}
              onClick={() => setWeek(w)} onPointerEnter={e => { if (e.pointerType === "mouse") setWeek(w); }}>
              <span>{t("app.shortWeek", { n: w + 1 })}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="hj-questions">
        <h4>{t("app.tracked")}<span>{t("app.latest")}</span></h4>
        {prompts.map((q, index) => (
          <a key={q.id} href="#find" onClick={() => onQuestion(index)}>
            <ProviderMark id={q.provider} size={16} />
            <span className="sr-only">{q.name}</span>
            <span className="hj-prompt">{t(`${example}.${q.id}`)}</span>
            <span className="hj-status" data-status={q.status}>{t(`app.${q.status}`)}</span>
            <span aria-hidden>›</span>
          </a>
        ))}
      </div>
    </div>
  );
}

const views = [
  { step: 0, id: "top", name: "visibility", icon: "M3 17V6m0 11h15M6 13l4-5 3 2 4-6" },
  { step: 1, id: "find", name: "answers", icon: "M3 4h14v10H9l-5 3v-3H3V4ZM6 8h8m-8 3h5" },
  { step: 2, id: "evidence", name: "competitors", icon: "M3 16V9h3v7zM9 16V4h3v12zm6 0v-6h3v6z" },
  { step: 4, id: "build", name: "execution", icon: "M10 2 2 6l8 4 8-4zm-8 8 8 4 8-4M2 14l8 4 8-4" },
  { step: 6, id: "review", name: "results", icon: "M3 10a7 7 0 1 0 14 0a7 7 0 1 0-14 0M7 10l2 2 4-4" }
] as const;

type WorkspaceProps = Selection & {
  chapter: Chapter | 0;
  onExample: (next: Example) => void;
  delivered?: boolean;
  docked: boolean;
};

export function JourneyDemo({ chapter, example, onExample, delivered = true, docked, question, onQuestion }: WorkspaceProps) {
  const t = useTranslations("harbor.journey");
  const selected = views.findIndex(view => chapter === view.step);
  const next = views[selected + 1];
  const selection = { example, question, onQuestion };
  const isClient = chapter === 6;
  return (
    <div className="hj-workspace">
      <div className="hj-demo-head">
        <SiteBrandLockup />
        {isClient ? <strong className="hj-project">Laba Records</strong> : (
          <label className="hj-project">
            <bdi>{examples[example][0].name}</bdi>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
              <path d="m3 6 5 5 5-5" />
            </svg>
            <select aria-label={t("switcher")} value={example} onChange={e => onExample(e.target.value as Example)}>
              {EXAMPLES.map((id, i) => <option value={id} key={id}>{examples[id][0].name} · {t(i ? "services" : "software")}</option>)}
            </select>
          </label>
        )}
        <span className="hj-sample">{t(isClient ? "app.client" : "app.sample")}</span>
      </div>
      <nav className="hj-views" aria-label={t("app.navigation")}>
        {views.map(({ step, id, name, icon }) => (
          <a key={id} href={`#${id}`} aria-current={chapter === step ? "step" : undefined}>
            <svg aria-hidden width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round"><path d={icon}/></svg>
            {t(`app.${name}`)}
          </a>
        ))}
      </nav>
      <div className="hj-screens">
        {views.map(({ step, id }) => {
          // Desktop panes stay mounted to preserve edits on reverse scroll.
          // In stacked layouts each chapter renders only its own screen.
          const active = step === chapter;
          if (!docked && !active) return null;
          return (
            <div key={id} className="hj-screen" data-view={id} inert={!active} aria-hidden={!active}>
              {step === 0 && <Visibility {...selection} />}
              {step === 1 && <Answer {...selection} />}
              {step === 2 && <Evidence example={example} />}
              {step === 4 && <Implementation example={example} delivered={delivered} />}
              {step === 6 && <Outcome />}
            </div>
          );
        })}
      </div>
      {docked && <div className="hj-foot">
        <span className="hj-position" aria-hidden>{views.map(view => <i key={view.id} data-current={view.step === chapter} />)}</span>
        <a href={next ? `#${next.id}` : "#top"}>
          {t(next ? `app.open_${next.id}` : "app.restart")} <span aria-hidden>{next ? "→" : "↑"}</span>
        </a>
      </div>}
    </div>
  );
}
