import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { BrandMark } from "@/components/sections/home-v2/workspace-icons";

export const projects = {
  zoom: { path: "/zoom", engine: "ChatGPT", logo: "chatgpt", status: "missing" },
  hubspot: { path: "/hubspot", engine: "Perplexity", logo: "perplexity", status: "mentioned" },
  seats: { path: "/pricing", engine: "Google", logo: "google", status: "cited" }
} as const;
export const product = { name: "Callnest", domain: "callnest.example" };
export const rival = { name: "Briefkit", domain: "briefkit.example" };
export type Project = keyof typeof projects;
const ids = Object.keys(projects) as Project[];
type Engine = "all" | Project;
type View = "overview" | "answers" | "breakdown" | "competitors";

// Sampled every two days, across the same three providers for each brand.
const brands = [
  { name: rival.name, color: "#b496ff", values: [63,61,64,62,66,69,74,70,69,72,70,69,70,70,71], offsets: [4,-3,-1] },
  { name: "Talkgrid", color: "#45d7a7", values: [44,42,45,44,46,50,46,49,48,49,49,53,49,51,50], offsets: [2,3,-5] },
  { name: product.name, color: "#5e8fff", values: [19,22,22,24,23,27,26,29,28,30,32,29,30,30,31], offsets: [-4,1,3] },
  { name: "Recaply", color: "#889ab8", values: [12,15,14,17,16,18,15,17,16,17,19,18,16,18,19], offsets: [-1,3,-2] }
];
function chartData(engine: Engine, short: boolean) {
  return brands.map(brand => {
    const offset = engine === "all" ? 0 : brand.offsets[ids.indexOf(engine)];
    const values = brand.values.slice(short ? 7 : 0).map(v => v + offset);
    const score = values[values.length - 1];
    return { ...brand, score, delta: score - values[0], values };
  });
}

function curve(values: number[]) {
  const step = 800 / (values.length - 1);
  const y = (i: number) => (80 - values[Math.min(values.length - 1, Math.max(i, 0))]) * 2;
  return values.map((_, i) => {
    if (!i) return "M0 " + y(0);
    const a = y(i-1) + (y(i)-y(i-2)) / 6;
    const b = y(i) - (y(i+1)-y(i-1)) / 6;
    return `C${(i-2/3)*step} ${a} ${(i-1/3)*step} ${b} ${i*step} ${y(i)}`;
  }).join(" ");
}

type Series = ReturnType<typeof chartData>;
function Chart({ series, engine }: { series: Series; engine: Engine }) {
  const t = useTranslations("harbor.sample");
  const [selected, setSelected] = useState<number | null>(null);
  const fill = useId();
  const own = series[2];
  const last = own.values.length - 1;
  const point = selected;
  const day = (i: number) => t("date", {day: 29 - (last-i)*2});
  const x = (i: number) => i / last * 100 + "%";
  const y = (v: number) => (80-v) * 1.25 + "%";
  const top = engine === "all" ? "seats" : engine;
  const counts = [6,3,5].map(n => last === 7 ? Math.ceil(n/2) : n);
  const citations = engine === "all" ? counts.reduce((sum, n) => sum + n, 0) : counts[ids.indexOf(engine)];
  return (
    <section className="sd-analytics" aria-label={t("chart")}>
      <div className="sd-chart-head">
        <div className="sd-score" title={t("score")}>{t("visibility")} <b dir="ltr">{own.score}%</b>
          <small dir="ltr">↗ +{own.delta} pp</small>
        </div>
        <div className="sd-legend" dir="ltr">
          {series.map(b => <span key={b.name}><i style={{background:b.color}}/>{b.name} <b>{b.score}%</b></span>)}
        </div>
      </div>
      <div className="sd-plot" dir="ltr">
        {[80,60,40,20,0].map(n => <span key={n} style={{top:y(n)}}>{n}%</span>)}
        <svg viewBox="0 0 800 160" preserveAspectRatio="none" aria-hidden="true">
          <defs><linearGradient id={fill} x2="0" y2="1">
            <stop stopColor={own.color} stopOpacity=".32" /><stop offset="1" stopColor={own.color} stopOpacity=".025"/>
          </linearGradient></defs>
          <path d={curve(own.values)+" V160 H0Z"} fill={`url(#${fill})`}/>
          {series.map(b => <path key={b.name} d={curve(b.values)} stroke={b.color} fill="none"
            strokeWidth={b === own ? 2.5 : 1.55} vectorEffect="non-scaling-stroke" />)}
        </svg>
        {series.map(b => <i key={b.name} style={{top:y(b.score),background:b.color}}/>)}
        {[0, .25, .5, .75, 1].map(f => <small key={f} style={{left:f*100+"%"}}>{t("date",{day:29-Math.round((1-f)*last*2)})}</small>)}
        {point !== null && <div className="sd-marker" style={{left:x(point)}}>
          <i style={{top:y(own.values[point])}}/>
          <div data-end={point >= last/2}>
            <b>{day(point)}</b>
            {series.map(b => <span key={b.name}><i style={{background:b.color}}/>{b.name}<b>{b.values[point]}%</b></span>)}
          </div>
        </div>}
        <input type="range" min="0" max={last} value={point ?? last} aria-label={t("inspect")}
          aria-valuetext={[day(point ?? last), ...series.map(b => b.name+" "+b.values[point ?? last]+"%")].join(", ")}
          onPointerMove={e => {
            if (e.pointerType !== "mouse") return;
            const rect = e.currentTarget.getBoundingClientRect();
            setSelected(Math.max(0, Math.min(last, Math.round(last*(e.clientX-rect.left)/rect.width))));
          }}
          onFocus={() => setSelected(point ?? last)} onBlur={() => setSelected(null)}
          onPointerLeave={() => setSelected(null)} onChange={e => setSelected(e.target.valueAsNumber)} />
      </div>
      <div className="sd-stats">
        <span><BrandMark name={projects[top].logo} size={14}/>{engine === "all" ? t("leader") : t("engine")} <b dir="ltr">{projects[top].engine} {engine === "all" && "(34%)"}</b></span>
        <span>{t("tracked")} <b>{engine === "all" ? 120 : 40}</b></span>
        <span>{t("cites")} <b dir="ltr">+{citations}</b></span>
      </div>
    </section>
  );
}

function EngineComparison({ short, inspect }: { short: boolean; inspect: (id: Project) => void }) {
  const t = useTranslations("harbor.sample");
  const rows = ids.map(id => {
    const [leader, , own] = chartData(id, short);
    return { id, own, leader, gap: leader.score - own.score };
  }).sort((a, b) => b.gap - a.gap);

  return <section className="sd-comparison">
    <h4>{t("comparison")}</h4>
    <p>{t("score")}</p>
    {rows.map(({ id, own, leader, gap }) => (
      <button key={id} type="button" onClick={() => inspect(id)}>
        <strong><BrandMark name={projects[id].logo} size={18} />{projects[id].engine}</strong>
        <bdi>{t("gap", { gap })}</bdi>
        {[own, leader].map(brand => <span key={brand.name}>
          {brand.name}<i><i style={{ width: brand.score + "%", backgroundColor: brand.color }} /></i>
          <bdi>{brand.score}%</bdi>
        </span>)}
        <small>{t(`${id}.query`)} ↗</small>
      </button>
    ))}
  </section>;
}

function Competitors({ series }: { series: Series }) {
  const t = useTranslations("harbor.sample");
  return <div className="sd-ranks">
    <div>{["brand","trend","visibility","delta"].map(k => <small key={k}>{t(k)}</small>)}</div>
    {series.map(b => <div key={b.name}>
      <strong dir="ltr">{b.name}</strong>
      <svg viewBox="0 0 800 160" preserveAspectRatio="none" aria-hidden="true">
        <path d={curve(b.values)} stroke={b.color} strokeWidth="2" vectorEffect="non-scaling-stroke" fill="none"/>
      </svg>
      <b dir="ltr">{b.score}%</b><span dir="ltr">+{b.delta} pp</span>
    </div>)}
  </div>;
}

export function Visibility({ initial, detail, open }: {
  initial: Project; detail: boolean; open: (project: Project) => void;
}) {
  const t = useTranslations("harbor.sample");
  const [project, choose] = useState(initial);
  const [view, setView] = useState<View>(detail ? "answers" : "overview");
  const [filtered, setEngine] = useState<Engine>("all");
  const [short, setShort] = useState(false);
  const series = chartData(filtered, short);
  const current = projects[project];
  const items = filtered === "all" ? ids : [filtered];
  return <div className="sd-dashboard" data-view={view}>
    <div className="sd-heading">
      <h3>{t("analysis")}</h3>
      {view !== "breakdown" && <select value={filtered} aria-label={t("engine")} onChange={e => {
        const next=e.target.value as Engine;
        setEngine(next);
        if (next !== "all") choose(next);
      }}>
        <option value="all">{t("engines")}</option>
        {ids.map(id => <option key={id} value={id}>{projects[id].engine}</option>)}
      </select>}
      {view !== "answers" && <select value={short ? "short":"range"} aria-label={t("period")} onChange={e=>setShort(e.target.value==="short")}>
        <option value="range">{t("range")}</option><option value="short">{t("short")}</option>
      </select>}
    </div>
    <div className="sd-tabs" role="group" aria-label={t("workspace")}>
      {(["overview","answers","breakdown","competitors"] as const).map(id=>
        <button key={id} type="button" aria-pressed={view===id} onClick={()=>setView(id)}>{t(id)}</button>)}
    </div>
    {(view === "overview" || view === "competitors") && <Chart key={filtered+String(short)} series={series} engine={filtered} />}
    {view === "breakdown" ? <EngineComparison short={short} inspect={id => {
      setEngine(id);
      choose(id);
      setView("answers");
    }} /> : view === "competitors" ? <Competitors series={series}/> :
      <section className="sd-questions">
        <div className="sd-qhead"><h4>{t("questions")}</h4><small>{t("date",{day:29})}</small></div>
        <div className="sd-evidence">
          <div className="sd-list" role="group" aria-label={t("choose")}>
            <div>{["source","engine","status"].map(k=><small key={k}>{t(k)}</small>)}</div>
            {items.map(id => <button type="button" key={id} aria-pressed={project===id}
              data-conversion="sample" data-detail={id} onClick={()=>choose(id)}>
              <span>{t(`${id}.query`)}</span>
              <span className="sd-engine"><BrandMark name={projects[id].logo} size={14}/>{projects[id].engine}</span>
              <span className="sd-badge" data-state={projects[id].status}>{t(projects[id].status)}</span>
            </button>)}
          </div>
          <div className="sd-excerpt sd-enter" key={project}>
            <strong><BrandMark name={current.logo} size={16}/>{t("sample")} · {current.engine}</strong>
            <h4>{t(`${project}.query`)}</h4>
            <p>{t(`${project}.sample`)}</p>
            <bdi dir="ltr">[1] {rival.domain}{current.path}</bdi>
            {current.status === "cited" && <bdi dir="ltr"> [2] {product.domain}{current.path}</bdi>}
            <div><b>{t("opportunity")}</b> {t(`${project}.issue`)}</div>
            {view === "answers" && <section className="sd-source-detail">
              <strong>{t("citation")} · {rival.name}</strong>
              <blockquote>“{t(`${project}.quote`)}”</blockquote>
              <strong>{t("original")} · {product.name}</strong>
              <blockquote>“{t(`${project}.old`)}”</blockquote>
            </section>}
            <button className="sd-investigate" type="button" onClick={() => open(project)}>
              {t("openProject")} · {t(`${project}.name`)} <span aria-hidden>↗</span>
            </button>
          </div>
        </div>
      </section>}
  </div>;
}
