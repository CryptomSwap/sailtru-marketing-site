"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { DemoPointer, useWalkthrough } from "./demo-playback";
import { Link } from "@/i18n/navigation";
import { AccentText } from "@/components/ui/accent-text";
import { SiteBrandLockup } from "@/components/brand/site-brand-lockup";
import { BrandMark, PauseIcon, PlayIcon } from "@/components/sections/home-v2/workspace-icons";
import { product, projects, rival, Visibility, type Project } from "./demo-visibility";

const nav = [
  "M3 19V5M3 19H21M7 13L11 9L15 12L21 5",
  "M4 4H20V17H10L4 21Z M8 9H16 M8 13H13",
  "M5 3H15L19 7V21H5ZM14 3V8H19M9 12H15M9 16H13",
  "M3 11a9 9 0 1 1 2 7M3 5V11H9M12 7V12L16 14"
];
const check = "M4 12L10 18L20 6";
function Icon({ path }: { path: string }) {
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round">
    <path d={path} />
  </svg>;
}

type Walk = ReturnType<typeof useWalkthrough>;

function PagePreview({ project, walk }: { project: Project; walk: Walk }) {
  const t = useTranslations("harbor.sample");
  const [chosen, setChosen] = useState<"A" | "B" | null>(null);
  const selected = chosen ?? (walk.cue === "preview" || walk.cue === "choose" ? "A" : "B");
  return <div className="sd-preview sd-enter">
    <strong dir="ltr"><i>{product.name[0]}</i> {product.name}</strong>
    <h4>{t(`${project}.heading`)}</h4>
    <p>{t(`${project}.note`)}</p>
    <div className="sd-options" role="group" aria-label={t(`${project}.heading`)}>
      {(["A", "B"] as const).map(option => <button key={option} type="button"
        data-aim={option === "B" ? "option" : "initial"} aria-pressed={selected === option}
        onClick={() => { walk.jump("verify"); setChosen(option); }}>
        {t(`${project}.option${option}`)}
      </button>)}
    </div>
    <output className="sd-outcome" data-aim="page">
      {project === "zoom" && <span className="sd-participants" aria-hidden="true">
        <i>MC</i><i>JD</i>
        {selected === "A" && <i><Icon path="M5 10V14M9 6V18M13 3V21M17 7V17M21 10V14" /></i>}
      </span>}
      <span>{t(`${project}.detail${selected}`)}</span>
      <b key={selected} className="sd-enter">{t(`${project}.value${selected}`)}</b>
    </output>
  </div>;
}

function Screen({ project, walk }: { project: Project; walk: Walk }) {
  const t = useTranslations("harbor.sample");
  const {screen, cue, jump} = walk;
  const evidence = cue === "evidence" || cue === "review";
  const preview = screen === 2 && cue !== "changes" && cue !== "openPreview";
  const path = <bdi dir="ltr">{product.domain}{projects[project].path}</bdi>;
  if (screen === 1) return <>
    <p className="sd-chat">{t(`${project}.prompt`)}</p>
    <div className="sd-agent" data-aim="agent"><span className="sd-sail" />{t("found")}</div>
    {cue === "search" ? <p className="sd-loading">{t("checking")}</p> : <div className="sd-enter">
      <p data-aim="answer">{t(`${project}.answer`)}</p>
      <div className="sd-source">
        <span className="sd-line"><strong>{t("source")} · {projects[project].engine}</strong><BrandMark name={projects[project].logo} size={18} /></span>
        <p>{t(`${project}.query`)}</p>
        <button type="button" data-aim="source" aria-expanded={evidence} onClick={() => jump(evidence ? "answer" : "evidence")}>
          <Icon path="M10 14L14 10M8 11L5 14A4 4 0 0 0 11 20L14 17M10 7L13 4A4 4 0 0 1 19 10L16 13"/>
          {t("citation")} <bdi dir="ltr">{rival.domain}{projects[project].path}</bdi><Icon path="M6 9L12 15L18 9"/>
        </button>
        {evidence && <blockquote className="sd-enter" data-aim="quote">“{t(`${project}.quote`)}”</blockquote>}
      </div>
    </div>}
  </>;
  if (screen === 2) return <>
    <div className="sd-file"><Icon path={nav[2]} />{path}
      <div role="group" aria-label={t("delivery")}>
        <button type="button" aria-pressed={!preview} onClick={() => jump("changes")}>{t("compare")}</button>
        <button type="button" data-aim="preview" aria-pressed={preview} onClick={() => jump("verify")}>{t("preview")}</button>
      </div>
    </div>
    {preview ? <PagePreview project={project} walk={walk} /> :
      <div className="sd-diff sd-enter">
        <div><strong>− &nbsp;{t("original")}</strong><p>{t(`${project}.old`)}</p></div>
        <div data-aim="revision"><strong>+ &nbsp;{t("updated")}</strong><p>{t(`${project}.new`)}</p></div>
      </div>}
    <p className="sd-build"><Icon path={check} />{t(`${project}.build`)}</p>
  </>;
  return <div className="sd-history">
    <div className="sd-success" data-aim="result"><Icon path={check} />{t("published")}</div>
    <h4 className="sd-result">{t(`${project}.result`)}</h4>
    <div className="sd-retest">
      <strong><BrandMark name={projects[project].logo} size={16} />{t("retest")}</strong>
      <p>{t(`${project}.query`)}</p>
      <small>{t("before")}</small><p>{t(`${project}.sample`)}</p>
      <small>{t("after")}</small><p>{t(`${project}.after`)}</p>
      <bdi dir="ltr">[1] {product.domain}{projects[project].path}</bdi>
    </div>
    <div className="sd-source"><strong>{t("follow")}</strong><p>{t(`${project}.track`)}</p></div>
  </div>;
}

// Keep typing local to the composer so the chart stays still while Mia types.
function Message({ prompt, walk }: { prompt: string; walk: Walk }) {
  const t = useTranslations("harbor.sample");
  const [length, setLength] = useState(0);
  const { cue, running, reduced } = walk;
  useEffect(() => {
    if (cue !== "type" || !running || length >= prompt.length) return;
    const delay = (prompt[length] === " " ? 88 : 28 + length * 17 % 32) * 52 / prompt.length;
    const id = window.setTimeout(() => setLength(length + 1), delay);
    return () => clearTimeout(id);
  }, [length, cue, running, prompt]);
  const typed = reduced || cue === "send" ? prompt : cue === "type" ? prompt.slice(0,length) : "";
  return <button type="button" className="sd-message" data-aim="input" onClick={() => walk.goTo(1)}>
    <span className="sr-only">{t("ask")} · {prompt}</span>
    <span aria-hidden="true" data-empty={!typed}>{typed || t("question")}</span>
  </button>;
}

function Workspace() {
  const t = useTranslations("harbor.sample");
  const walk = useWalkthrough();
  const [project, setProject] = useState<Project>("zoom");
  const { ref, screen, cue, running, playing, ended, reduced, toggle, replay, goTo } = walk;
  const sending = cue === "search";
  const publishing = cue === "publish";
  const action = <button type="button" className="sd-action" data-aim="action"
    aria-label={publishing ? t("publishing") : t(`actions.${screen}`)}
    onClick={() => ended ? replay() : goTo(screen+1)} disabled={sending || publishing}>
    {publishing ? <span className="sd-loading">{t("publishing")}</span> : <>
      {screen === 0 ? <span>{t("ask")}</span> : t(`actions.${screen}`)}
      <Icon path={screen === 0 ? "M12 20V4M5 11L12 4L19 11" : ended ? nav[3] : screen === 2 ? check : "M4 12H20M13 5L20 12L13 19"} />
    </>}
  </button>;
  return (
    <div id="sample-report" className="sd-app" ref={ref} data-running={running} data-cue={cue} data-screen={screen}
      onKeyDown={e => { if (e.key === "Escape" && screen) goTo(0); }}>
      <div className="sd-browser">
        <span className="sd-lights" aria-hidden="true"><i/><i/><i/></span>
        <SiteBrandLockup />
        <span className="sd-address" dir="ltr">app.sailtru.com/{["visibility","assistant","changes","activity"][screen]}</span>
        <small>{t("demo")}</small>
        {!reduced && <button type="button" className="sd-player" onClick={toggle}
          aria-label={t(ended ? "restart" : playing ? "pause" : "resume")}>
          {ended ? <Icon path={nav[3]} /> : playing ? <PauseIcon /> : <PlayIcon />}
        </button>}
      </div>
      <div className="sd-rail" role="group" aria-label={t("workspace")}>
        <span className="sd-sail"/>
        {nav.map((path, i) => <button type="button" key={path} onClick={() => goTo(i)} aria-pressed={screen===i}
          title={t(`steps.${i}`)} aria-label={t(`steps.${i}`)}><Icon path={path}/></button>)}
        <span className="sd-avatar" title="Mia Chen">MC</span>
      </div>
      <div className="sd-top">
        <strong dir="ltr"><i>{product.name[0]}</i> {product.name}</strong>
        <span>/</span>
        <span>{t("journey")}</span>
        <small><i/>{t("tracking")}</small>
      </div>
      <div className="sd-window">
        <div className="sd-home" inert={screen !== 0}>
          <Visibility key={walk.session} project={project} compact={screen !== 0} inspect={cue === "inspect"}
            pause={()=>goTo(0)} choose={id=>{setProject(id);goTo(0);}} />
          {screen === 0 && <div className="sd-command sd-input">
            <span className="sd-sail" />
            <Message prompt={t(`${project}.prompt`)} key={walk.run} walk={walk} />
            {action}
          </div>}
        </div>
        {screen !== 0 && <>
          <section className="sd-drawer" aria-label={t(`steps.${screen}`)}>
            <header>
              <span className="sd-sail"/><h3 aria-live="polite">{t(`steps.${screen}`)}</h3>
              <button type="button" aria-label={t("back")} onClick={()=>goTo(0)}><Icon path="M6 6L18 18M6 18L18 6"/></button>
            </header>
            <div key={project+screen} className="sd-content sd-enter">
              <Screen project={project} walk={walk} />
            </div>
            <div className="sd-command">
              <span>{screen === 2 ? t("stage") : t(`${project}.name`)}</span>
              {action}
            </div>
          </section>
        </>}
      </div>
      {!reduced && <>
        <div className="sd-progress" aria-hidden="true" style={{ "--played": walk.progress * 100 + "%" } as CSSProperties}><i key={walk.run + cue} style={{
          width: walk.interval * 100 + "%", animationDuration: walk.ms + "ms"
        }} /></div>
        <DemoPointer root={ref} state={walk.pointer} />
      </>}
    </div>
  );
}

export function SampleReportSection({ standalone = false }: { standalone?: boolean }) {
  const t = useTranslations("harbor.sample");
  const Title = standalone ? "h1" : "h2";
  return (
    <section className="hb-sec hb-sample" aria-labelledby="hb-sample-title">
      <div className="hb-shell">
        <header className="sd-intro" id="build-examples">
          <Title className="hb-title" id="hb-sample-title">
            <AccentText text={t("title")} accentClassName="hb-title__accent" as="span" />
          </Title>
          <p>{t("intro")}</p>
        </header>
        <Workspace />
        <div className="sd-note">
          <p>{t("disclosure")}</p>
          <Link href="/contact?intent=project" data-conversion="project">{t("cta")} <span aria-hidden="true">↗</span></Link>
        </div>
      </div>
    </section>
  );
}
