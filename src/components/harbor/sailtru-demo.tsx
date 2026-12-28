"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { DemoPicker, useDisclosure } from "./demo-controls";
import { projectsInOrder, useWalkthrough } from "./demo-playback";
import { ProjectPreview } from "./demo-preview";
import { Link } from "@/i18n/navigation";
import { AccentText } from "@/components/ui/accent-text";
import { SiteBrandLockup } from "@/components/brand/site-brand-lockup";
import { BrandMark, PauseIcon, PlayIcon } from "@/components/sections/home-v2/workspace-icons";
import { product, projects, Visibility, type Project } from "./demo-visibility";

const paths = {
  assistant: "M12 2l2.3 7.7L22 12l-7.7 2.3L12 22l-2.3-7.7L2 12l7.7-2.3Z",
  analysis: "M3 4v16h18M7 15l4-5 4 2 6-8M16 4h5v5",
  seats: "M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM8 7h8M8 12h.2m3.8 0h.2m3.8 0h.2M8 17h.2m3.8 0h.2m3.8 0h.2",
  zoom: "M3 4h18v16H3zM3 9h18M7 6.5h.1M10 6.5h.1",
  hubspot: "M3 3h7v7H3zM14 14h7v7h-7zM10 6.5h5a2.5 2.5 0 0 1 2.5 2.5v5M15 11.5l2.5 2.5 2.5-2.5",
  priority: "M5 21V4m0 1c4-6 10 5 15-1v11c-5 5-11-6-15 0",
  measure: "M4 19v-5m6 5V5m6 14V9m5 10V3",
  close: "M6 6l12 12M6 18L18 6",
  replay: "M3 11a9 9 0 1 1 2 7M3 5v6h6",
  arrow: "M5 12h14m-6-6 6 6-6 6",
  check: "M4 12l5 5L20 6",
  next: "M5 5l11 7-11 7ZM19 5v14",
  tools: "M8 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm14 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm-7 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM8 6h8M6.5 8.6l4 6.8m3 0 4-6.8",
  chevron: "m6 9 6 6 6-6",
};

function Icon({ name }: { name: keyof typeof paths }) {
  return <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round">
    <path d={paths[name]} />
  </svg>;
}

type Walk = ReturnType<typeof useWalkthrough>;

function WorkTimer({ walk }: { walk: Walk }) {
  const t = useTranslations("harbor.sample");
  return <small className="sd-timer" data-done={walk.done}>
    {walk.done ? <span className="sd-finished" role="status">
      {t("worked", { seconds: walk.seconds })}
    </span> : <>
      <span className="sd-wave" aria-hidden><i /><i /><i /><i /><i /></span>
      <span className="sd-working">{t("working")}</span>
      <span role="timer" className="sd-seconds" key={walk.seconds}>
        {t("seconds", { seconds: walk.seconds })}
      </span>
    </>}
  </small>;
}

function Execution({ walk }: { walk: Walk }) {
  const t = useTranslations("harbor.sample");
  const { project, step, done } = walk;
  const [expanded, setExpanded] = useState(false);
  const actions = ["read", "compare", "buildTool"] as const;
  const current = step < 1 ? 0 : step < 3 ? 1 : 2;
  if (!done) return <div className="sd-processing" role="status">
    <i aria-hidden />
    <span key={current} className="sd-enter">{t(`${project}.${actions[current]}`)}</span>
  </div>;

  return <div className="sd-execution">
    <button type="button" aria-expanded={expanded} onClick={() => {
      walk.pause();
      setExpanded(!expanded);
    }}>
      <Icon name="check" />{t("executed")}
      <strong><Icon name="tools" />{t(`${project}.agent`)}</strong>
      <Icon name="chevron" />
    </button>
    {expanded && <ol className="sd-enter">
      {actions.map((action, i) => <li key={action}><Icon name="check" />{t(`${project}.completed.${i}`)}</li>)}
    </ol>}
  </div>;
}

function Response({ text, stream }: { text: string; stream: boolean }) {
  if (!stream) return <p>{text}</p>;
  const words = text.split(" ");
  return <p>{words.map((word, i) => (
    <span key={i} className="sd-word" style={{ animationDelay: (i * 980 / words.length) + "ms" }}>
      {word}{" "}
    </span>
  ))}</p>;
}

function FollowUp({ project, investigate, pause }: {
  project: Project; investigate: () => void; pause: () => void;
}) {
  const t = useTranslations("harbor.sample");
  const [question, setQuestion] = useState<"priority" | "measure" | null>(null);
  const { open, setOpen, id, container, toggle } = useDisclosure();
  return <div className="sd-ask" {...container}>
    <button type="button" {...toggle}
      onClick={() => { pause(); setQuestion(null); setOpen(!open); }}>
      <Icon name="assistant" />{t("ask")}<Icon name={open ? "close" : "arrow"} />
    </button>
    {open && <div className="sd-prompts" id={id}>
      {(["priority", "measure"] as const).map(key => <div key={key}>
        <button type="button" aria-expanded={question === key}
          onClick={() => setQuestion(question === key ? null : key)}>
          <Icon name={key} />{t(key)}<Icon name="chevron" />
        </button>
        {question === key && <p role="status" className="sd-enter">
          {t(`${project}.${key === "measure" ? "track" : "reason"}`)}
        </p>}
      </div>)}
      <button type="button" onClick={() => { setOpen(false); investigate(); }}>
        <Icon name="analysis" />{t("evidence")}<Icon name="arrow" />
      </button>
    </div>}
  </div>;
}

function Conversation({ walk, investigate }: { walk: Walk; investigate: () => void }) {
  const t = useTranslations("harbor.sample");
  const { project, step, pause, showResult } = walk;
  const item = projects[project];
  const [closed, setClosed] = useState(false);
  const [approved, setApproved] = useState(false);
  const preview = walk.previewReady && !closed;
  function showPreview() {
    showResult(project);
    setClosed(false);
  }

  return <div className="sd-stage" data-open={preview}>
    <div className="sd-conversation">
      <div className="sd-thread">
        <p className="sd-prompt">{t(`${project}.prompt`)}</p>
        <div className="sd-agent">
          <span className="sd-sail" />Sailtru
          <WorkTimer walk={walk} />
        </div>
        {step >= 1 && <Response text={t(`${project}.insight`)} stream={step === 1} />}
        {step >= 2 && <div className="sd-facts sd-enter">
          <div>{project === "hubspot" ? <span>Callnest</span> :
            <><BrandMark name={item.logo} size={15} /><span>{item.engine}</span></>}
            <b>{t(`${project}.first`)}</b></div>
          <div><BrandMark name="hubspot" size={15} /><span>HubSpot</span>
            <b>{t(`${project}.second`)}</b></div>
        </div>}
        {step >= 3 && <Response text={t(`${project}.build`)} stream={step === 3} />}
        <Execution walk={walk} />
        {walk.done && <button type="button" className="sd-file sd-enter" aria-expanded={preview}
          onClick={() => { if (preview) { pause(); setClosed(true); } else showPreview(); }}>
          <Icon name={project} />
          <span>{t(`${project}.file`)}<small>{t(approved ? "approved" : "stage")}</small></span>
          {t(preview ? "hide" : "open")}
        </button>}
      </div>
      <div className="sd-follow">
        <FollowUp project={project} pause={pause} investigate={investigate} />
        {!walk.done && <button type="button" onClick={showPreview}>{t("open")} <Icon name="arrow" /></button>}
      </div>
    </div>
    <div className="sd-output" hidden={!preview} onPointerDown={pause} onFocus={pause}
      onKeyDown={e => { if (e.key === "Escape") setClosed(true); }}>
      <div className="sd-file-head">
        <Icon name={project} /><strong>{t(`${project}.file`)}</strong>
        <button type="button" aria-label={t("hide")} onClick={() => setClosed(true)}>
          <span>{t("findings")}</span><Icon name="close" />
        </button>
      </div>
      {preview && <div className="sd-mobile-receipt">
        <WorkTimer walk={walk} />
        <span><Icon name="check" />{t("executed")} · {t(`${project}.agent`)}</span>
      </div>}
      <div className="sd-art"><ProjectPreview project={project} /></div>
      <div className="sd-review">
        {approved ? <p role="status"><b>✓ {t("approved")}</b> {t(`${project}.track`)}</p> : <>
          <small>{t("stage")}</small>
          <button type="button" onClick={() => setApproved(true)}><Icon name="check" />{t("approve")}</button>
        </>}
      </div>
    </div>
  </div>;
}

function Workspace() {
  const t = useTranslations("harbor.sample");
  const walk = useWalkthrough();
  const { ref, project, running, paused, reduced, pause } = walk;
  const [analysis, setAnalysis] = useState(false);
  const [detail, setDetail] = useState(false);
  function switchProject(id: Project) {
    setAnalysis(false);
    walk.play(id);
  }
  function inspect(showAnswers: boolean) {
    pause();
    setDetail(showAnswers);
    setAnalysis(true);
  }

  return <div id="sample-report" className="sd-app" ref={ref}
    data-running={running} data-analysis={analysis} data-project={project}>
    <div className="sd-sidebar">
      <div className="sd-brand"><SiteBrandLockup /><small>{t("demo")}</small></div>
      <div className="sd-views" role="group" aria-label={t("workspace")}>
        <button type="button" aria-pressed={!analysis} onClick={() => setAnalysis(false)}>
          <Icon name="assistant" />{t("assistant")}
        </button>
        <button type="button" aria-pressed={analysis} onClick={() => inspect(false)}>
          <Icon name="analysis" />{t("analysis")}
        </button>
      </div>
      <div className="sd-recents" role="group" aria-label={t("projects")}>
        <small>{t("projects")}</small>
        {projectsInOrder.map(id => <button type="button" key={id} onClick={() => switchProject(id)}
          aria-pressed={!analysis && project === id} data-conversion="sample" data-detail={id}>
          <Icon name={id} />{t(`${id}.name`)}
        </button>)}
      </div>
      <div className="sd-company"><i>C</i><bdi dir="ltr">{product.name}</bdi></div>
    </div>
    <div className="sd-main" hidden={analysis}>
      <div className="sd-toolbar">
        <strong>{t(`${project}.name`)}</strong>
        <DemoPicker label={t("projects")} value={project} onChange={switchProject}
          options={projectsInOrder.map(id => ({ value: id, label: t(`${id}.name`), icon: <Icon name={id} /> }))} />
        {!reduced && <>
          <button type="button" aria-label={t("restart")} onClick={walk.replay}>
            <Icon name="replay" />
          </button>
          <button type="button" aria-label={t(paused ? "resume" : "pause")} onClick={walk.toggle}>
            {paused ? <PlayIcon /> : <PauseIcon />}
          </button>
        </>}
        <button type="button" aria-label={t("next")}
          onClick={() => switchProject(projectsInOrder[(projectsInOrder.indexOf(project) + 1) % projectsInOrder.length])}>
          <Icon name="next" />
        </button>
        {!reduced && <div className="sd-progress" aria-hidden>
          <i style={{width: walk.elapsed * 100 + "%"}} />
          <i key={`${project}-${walk.elapsed}-${walk.session}`} style={{width: walk.interval * 100 + "%", animationDuration: walk.ms + "ms"}} />
        </div>}
      </div>
      <Conversation key={project + walk.session} walk={walk} investigate={() => inspect(true)} />
    </div>
    {analysis && <Visibility initial={project} detail={detail} open={id => {
      setAnalysis(false);
      walk.showResult(id);
    }} />}
  </div>;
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
