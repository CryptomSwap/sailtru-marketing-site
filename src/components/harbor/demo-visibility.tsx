import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { DemoPicker } from "./demo-controls";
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

// Daily demo observations, June 1–29. Provider offsets average to zero.
const brands = [
  { name: product.name, color: "#68aaff", values: [19,18,20,18,17,13,14,19,21,20,29,31,28,26,29,27,24,24,26,33,38,36,39,35,37,32,28,30,31], offsets: [-4,1,3] },
  { name: rival.name, color: "#bfabed", values: [63,64,60,61,67,66,62,63,62,54,51,55,63,68,70,73,72,69,72,71,65,60,62,64,64,72,74,70,71], offsets: [4,-3,-1] },
  { name: "Talkgrid", color: "#84cbbd", values: [54,51,53,49,45,46,50,54,56,59,57,52,50,47,49,46,49,48,41,43,42,40,47,49,46,52,53,52,50], offsets: [2,3,-5] },
  { name: "Recaply", color: "#dfa677", values: [12,13,10,12,16,19,21,22,17,14,15,14,18,18,17,13,14,15,17,16,14,11,12,14,15,17,20,18,19], offsets: [-1,3,-2] }
];
function chartData(engine: Engine, short: boolean) {
  return brands.map(brand => {
    const values = brand.values.map((v, i) => {
      if (engine === "all") return v;
      // The relative share shifts between engines over the month.
      const shift = Math.round((28 - i) / 7);
      const index = ids.indexOf(engine);
      return v + brand.offsets[index] + (brand.name === product.name ? [shift,-shift,0][index] : 0);
    }).slice(short ? 14 : 0);
    const score = values[values.length - 1];
    return { ...brand, score, delta: score - values[0], values };
  });
}

function line(values: number[], min = 0, max = 80) {
  return values.map((v, i) =>
    `${i ? "L" : "M"}${800 * i / (values.length-1)} ${160 * (max-v) / (max-min)}`
  ).join(" ");
}

type Series = ReturnType<typeof chartData>;

function Change({ delta }: { delta: number }) {
  return <span className="sd-change" dir="ltr" data-down={delta < 0}>
    {delta !== 0 && <svg aria-hidden width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.4">
      <path d="M2 10 10 2M3 2h7v7"/>
    </svg>}{Math.abs(delta)} pp
  </span>;
}

function Chart({ series, engine }: { series: Series; engine: Engine }) {
  const t = useTranslations("harbor.sample");
  const [selected, setSelected] = useState<number | null>(null);
  const [focus, setFocus] = useState(0);
  const fill = useId();
  const active = series[focus];
  const last = active.values.length - 1;
  const point = selected ?? last;
  const day = (i: number) => t("date", {day: 29 - last + i});
  const x = (i: number) => i / last * 100 + "%";
  const y = (v: number) => (80-v) * 1.25 + "%";
  const top = engine === "all" ? "seats" : engine;
  const counts = [6,3,5].map(n => last === 14 ? Math.ceil(n/2) : n);
  const citations = engine === "all" ? counts.reduce((sum, n) => sum + n, 0) : counts[ids.indexOf(engine)];
  return (
    <section className="sd-analytics" aria-label={t("chart")}>
      <div className="sd-chart-caption"><h4>{t("visibility")}</h4><small>{t("score")}</small></div>
      <div className="sd-legend" role="group" aria-label={t("brand")}>
        {series.map((b,i) => <button key={b.name} type="button" aria-pressed={i === focus}
          onClick={() => setFocus(i)} style={{ "--series": b.color } as React.CSSProperties}>
          <span><i/>{b.name}</span>
          <b dir="ltr">{b.values[point]}%</b>
          <Change delta={b.values[point]-b.values[0]}/>
        </button>)}
      </div>
      <div className="sd-plot" dir="ltr">
        {[80,60,40,20,0].map(n => <span key={n} style={{top:y(n)}} data-tick={n+"%"} />)}
        <svg viewBox="0 0 800 160" preserveAspectRatio="none" aria-hidden="true">
          <defs><linearGradient id={fill} x2="0" y2="1">
            <stop stopColor={active.color} stopOpacity=".25" /><stop offset="1" stopColor={active.color} stopOpacity="0"/>
          </linearGradient></defs>
          <path d={line(active.values)+" V160 H0Z"} fill={`url(#${fill})`}/>
          {series.map(b => <path key={b.name} d={line(b.values)} stroke={b.color} fill="none"
            strokeWidth={b === active ? 2.5 : 1.35} opacity={b === active ? 1 : .62}
            vectorEffect="non-scaling-stroke" strokeLinejoin="round" />)}
        </svg>
        {[0, .25, .5, .75, 1].map(f => {
          const i = Math.round(f*last);
          return <small key={i} hidden={selected !== null && Math.abs(i-point) / last < .2} style={{left:x(i)}}>{day(i)}</small>;
        })}
        <div className="sd-marker" data-active={selected !== null} style={{left:x(point)}}>
          {series.map(b => <i key={b.name} data-focus={b === active} style={{top:y(b.values[point]),color:b.color}}/>)}
          {selected !== null && <b>{day(point)}</b>}
        </div>
        <input type="range" min="0" max={last} value={point} aria-label={t("inspect")}
          aria-valuetext={[day(point), ...series.map(b => b.name+" "+b.values[point]+"%")].join(", ")}
          onPointerMove={e => {
            if (e.pointerType !== "mouse") return;
            const rect = e.currentTarget.getBoundingClientRect();
            setSelected(Math.max(0, Math.min(last, Math.round(last*(e.clientX-rect.left)/rect.width))));
          }}
          onFocus={() => setSelected(point)} onBlur={() => setSelected(null)}
          onPointerLeave={e => {if (e.pointerType === "mouse") setSelected(null);}}
          onChange={e => setSelected(e.target.valueAsNumber)} />
      </div>
      <div className="sd-stats">
        <span><strong>{product.name}</strong><BrandMark name={projects[top].logo} size={14}/>{engine === "all" ? t("leader") : t("engine")} <b dir="ltr">{projects[top].engine} {engine === "all" && "(34%)"}</b></span>
        <span>{t("tracked")} <b>{engine === "all" ? 120 : 40}</b></span>
        <span>{t("cites")} <b dir="ltr">+{citations}</b></span>
      </div>
    </section>
  );
}

function EngineComparison({ short, inspect }: { short: boolean; inspect: (id: Project) => void }) {
  const t = useTranslations("harbor.sample");
  const rows = ids.map(id => {
    const [own, leader] = chartData(id, short);
    return { id, own, leader, gap: leader.score - own.score, startGap: leader.values[0] - own.values[0] };
  }).sort((a, b) => b.gap - a.gap);

  return <section className="sd-comparison">
    <h4>{t("comparison")}</h4>
    <p>{t("score")}</p>
    <div className="sd-keys">
      {brands.slice(0,2).map(b => <span key={b.name}><i style={{background:b.color}}/>{b.name}</span>)}
    </div>
    <div className="sd-ticks" dir="ltr">{[0,20,40,60,80,100].map(n => <span key={n}>{n}%</span>)}</div>
    {rows.map(({ id, own, leader, gap, startGap }) => (
      <button key={id} type="button" onClick={() => inspect(id)}>
        <strong><BrandMark name={projects[id].logo} size={18} />{projects[id].engine}</strong>
        <bdi><span>{t("date", { day: short ? 15 : 1 })} · {startGap} pp</span>
          <svg aria-hidden width="14" height="14" viewBox="0 0 16 16" stroke="currentColor" fill="none" strokeWidth="1.4">
            <path d="M1 8h13M9 3l5 5-5 5"/>
          </svg>{t("gap", { gap })}
        </bdi>
        <span className="sd-gap" dir="ltr">
          <i style={{ left: own.score+"%", width: gap+"%" }}/>
          {[own,leader].map(b => <b key={b.name} style={{ left: b.score+"%", color: b.color }}>
            <span>{b.name} </span>{b.score}%
          </b>)}
        </span>
        <small>{t(`${id}.query`)} <span aria-hidden>↗</span></small>
      </button>
    ))}
  </section>;
}

function Competitors({ series }: { series: Series }) {
  const t = useTranslations("harbor.sample");
  return <div className="sd-ranks">
    <div>{["brand","trend","visibility","delta"].map(k => <small key={k}>{t(k)}</small>)}</div>
    {[...series].sort((a,b) => b.score - a.score).map(b => <div key={b.name}>
      <strong dir="ltr"><i style={{ background:b.color }}/>{b.name}</strong>
      <svg viewBox="0 0 800 160" preserveAspectRatio="none" aria-hidden="true">
        <path d={line(b.values, Math.min(...b.values)-2, Math.max(...b.values)+2)} stroke={b.color}
          strokeWidth="1.55" strokeLinejoin="round" vectorEffect="non-scaling-stroke" fill="none"/>
      </svg>
      <b dir="ltr">{b.score}%</b><Change delta={b.delta}/>
    </div>)}
  </div>;
}

function CitationStatus({ status }: { status: typeof projects[Project]["status"] }) {
  const t = useTranslations("harbor.sample");
  return <span className="sd-status" data-state={status}>
    <svg aria-hidden width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
      <circle cx="8" cy="8" r="6.25" strokeDasharray={status === "missing" ? "2.4 1.52" : undefined}/>
      {status === "mentioned" && <path d="M8 2a6 6 0 0 0 0 12Z" fill="currentColor"/>}
      {status === "cited" && <path d="m5 8 2 2 4-4" strokeLinecap="round"/>}
    </svg>
    {t(status)}
  </span>;
}

const calendar = <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden>
  <rect x="1.75" y="3" width="12.5" height="11" rx="2"/>
  <path d="M5 1v4m6-4v4M2 7h12"/>
</svg>;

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
      {view !== "breakdown" && <DemoPicker<Engine> value={filtered} label={t("engine")}
        options={[{ value: "all", label: t("engines") }, ...ids.map(id => ({
          value: id, label: projects[id].engine, icon: <BrandMark name={projects[id].logo} size={14}/>
        }))]}
        onChange={next => {
          setEngine(next);
          if (next !== "all") choose(next);
        }} />}
      {view !== "answers" && <DemoPicker value={short ? "short":"range"} label={t("period")}
        options={["range","short"].map(value => ({ value, label: t(value), icon: calendar }))}
        onChange={value => setShort(value === "short")} />}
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
              <CitationStatus status={projects[id].status} />
            </button>)}
          </div>
          <div className="sd-excerpt sd-enter" key={project}>
            <strong><BrandMark name={current.logo} size={15}/>{t("sample")} · {current.engine}
              <CitationStatus status={current.status} />
            </strong>
            <h4>{t(`${project}.query`)}</h4>
            <p>{t(`${project}.sample`)}</p>
            <div className="sd-sources">
              {[rival, ...(current.status === "cited" ? [product] : [])].map(brand =>
                <bdi dir="ltr" key={brand.name}><i>{brand.name[0]}</i>{brand.name}{current.path}</bdi>)}
            </div>
            <div className="sd-insight"><b>{t("opportunity")}</b> {t(`${project}.issue`)}</div>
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
