import { DemoPicker } from "./demo-controls";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { BrandMark } from "@/components/sections/home-v2/workspace-icons";
import { product, type Project } from "./demo-visibility";

// All edits stay in the fictional preview, including the HubSpot test.
function Pricing() {
  const t = useTranslations("harbor.sample.seats");
  const [recorders, setRecorders] = useState(5);
  const [viewers, setViewers] = useState(15);
  return <div className="sd-pricing">
    <div className="sd-price-hero">
      <svg viewBox="0 0 360 150" preserveAspectRatio="none" aria-hidden>
        {Array.from({ length: 38 }, (_, i) => <path key={i}
          d={`M-5 ${115+i*2} C140 ${225-i*2},215 ${-120+i*9},380 ${32+i*3}`} />)}
      </svg>
      <bdi dir="ltr"><i />{product.name}</bdi>
      <h4>{t("heading")}</h4>
    </div>
    <div className="sd-price-body">
      {([["recorders", recorders, setRecorders, 1], ["viewers", viewers, setViewers, 0]] as const)
        .map(([key, value, change, min]) => (
          <label key={key}>
            <span>{t(key)} <small>{t(key === "recorders" ? "rate" : "free")}</small></span>
            <output>{value}</output>
            <input type="range" min={min} max="50" value={value} aria-label={t(key)}
              onChange={e => change(e.currentTarget.valueAsNumber)} />
          </label>
        ))}
      <div className="sd-total">
        <span>{t("total", { count: recorders + viewers })}</span>
        <b><bdi dir="ltr">${recorders * 15}</bdi><small>{t("monthly")}</small></b>
      </div>
    </div>
  </div>;
}

function ZoomPage() {
  const t = useTranslations("harbor.sample.zoom");
  const [bot, setBot] = useState(false);
  return <div className="sd-landing">
    <bdi dir="ltr"><i />{product.name}</bdi>
    <h4>{t("headline")}</h4>
    <p>{t("note")}</p>
    <div className="sd-call">
      <div aria-hidden><i>MC</i><i>JD</i>{bot && <i>C</i>}</div>
      <svg aria-hidden viewBox="0 0 320 64">
        {Array.from({ length: 64 }, (_, i) => {
          const height = Math.round(2 + Math.abs(22 * Math.sin(i * .21) * Math.cos(i * 1.33)));
          return <path key={i} d={`M${i * 5 + 2} ${32 - height}v${2 * height}`} />;
        })}
      </svg>
      <b>{t(bot ? "detailA" : "detailB")}</b>
    </div>
    <div className="sd-switch" role="group" aria-label={t("heading")}>
      {[false, true].map(mode => <button key={String(mode)} type="button" aria-pressed={bot === mode}
        onClick={() => setBot(mode)}>{t(mode ? "optionA" : "optionB")}</button>)}
    </div>
  </div>;
}

function FollowUp() {
  const t = useTranslations("harbor.sample.hubspot");
  const [assigned, setAssigned] = useState("Mia Chen");
  const [sent, setSent] = useState(false);
  return <div className="sd-automation">
    <div className="sd-transcript">
      <small>{t("call")}</small>
      <p>{t("detailA")}</p>
    </div>
    <div className="sd-flow" aria-hidden>↓</div>
    <div className="sd-task">
      <strong><BrandMark name="hubspot" size={22} />{t("task")}</strong>
      <h4>{t("todo")}</h4>
      <div className="sd-owner">{t("owner")}
        <DemoPicker label={t("owner")} value={assigned} onChange={setAssigned} disabled={sent}
          options={["Mia Chen", "Alex Ross"].map(name => ({ value: name, label: name }))} />
      </div>
      <p>{t("due")} <b>{t("friday")}</b></p>
      {sent && <output>✓ {t("assigned", { name: assigned })}</output>}
      <button type="button" onClick={() => setSent(!sent)}>{t(sent ? "reset" : "sync")}</button>
    </div>
  </div>;
}

export function ProjectPreview({ project }: { project: Project }) {
  if (project === "seats") return <Pricing />;
  if (project === "zoom") return <ZoomPage />;
  return <FollowUp />;
}
