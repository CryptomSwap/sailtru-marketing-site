"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { RotatingBrandSlot } from "@/components/ui/rotating-brand-slot";
import "@/components/ui/rotating-brand-slot.css";
import { Link } from "@/i18n/navigation";
import { homepageFields, scanHostname, type HomepageResult } from "@/lib/homepage-scan";
import { useDiagnosticScanContext } from "@/components/diagnostics/diagnostic-scan-context";

type ScanState =
  | { phase: "loading" | "unavailable" | "limited" }
  | { phase: "ready"; result: HomepageResult };

function trackScan(step: "start" | "complete" | "unavailable" | "limited") {
  window.dataLayer ??= [];
  window.dataLayer.push({ event: "homepage_scan_" + step });
}

/** Move only the reflected light. Pointer updates never re-render the form. */
function GlassReflection() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const rim = ref.current;
    const bar = rim?.parentElement;
    if (!rim || !bar) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = 0;
    let x = 0, y = 0, targetX = 0, targetY = 0;
    let clientX = 0, clientY = 0;
    let moved = false;

    const draw = (time: number) => {
      frame = 0;
      if (moved) {
        const bounds = rim.getBoundingClientRect();
        targetX = clientX - bounds.left;
        targetY = clientY - bounds.top;
        moved = false;
      }
      // Start at the entry point, then let the highlight trail slightly.
      const blend = last ? 1 - Math.exp(-Math.min(34, time - last) / 58) : 1;
      last = time;
      x += (targetX - x) * blend;
      y += (targetY - y) * blend;
      rim.style.setProperty("--light-x", x + "px");
      rim.style.setProperty("--light-y", y + "px");
      if (!rim.hasAttribute("data-lit")) rim.setAttribute("data-lit", "");
      if (Math.abs(x - targetX) + Math.abs(y - targetY) > 0.2) {
        frame = requestAnimationFrame(draw);
      }
    };

    let fadeTimer = 0;
    const follow = (event: PointerEvent) => {
      if (motion.matches) return;
      window.clearTimeout(fadeTimer);
      clientX = event.clientX;
      clientY = event.clientY;
      moved = true;
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const release = () => {
      window.clearTimeout(fadeTimer);
      cancelAnimationFrame(frame);
      last = frame = 0;
      rim.removeAttribute("data-lit");
    };
    const leave = (event: PointerEvent) => {
      // A tap can end before the first frame paints the reflection.
      if (event.pointerType === "touch") fadeTimer = window.setTimeout(release, 260);
      else release();
    };

    bar.addEventListener("pointerenter", follow);
    bar.addEventListener("pointermove", follow);
    bar.addEventListener("pointerleave", leave);
    bar.addEventListener("pointercancel", release);
    window.addEventListener("blur", release);
    motion.addEventListener("change", release);
    return () => {
      release();
      bar.removeEventListener("pointerenter", follow);
      bar.removeEventListener("pointermove", follow);
      bar.removeEventListener("pointerleave", leave);
      bar.removeEventListener("pointercancel", release);
      window.removeEventListener("blur", release);
      motion.removeEventListener("change", release);
    };
  }, []);

  return <span ref={ref} aria-hidden="true" className="scan-reflection" />;
}

function ScanMark() {
  return (
    <svg className="scan-mark" aria-hidden viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 10V6a3 3 0 0 1 3-3h4m12 0h4a3 3 0 0 1 3 3v4m0 12v4a3 3 0 0 1-3 3h-4m-12 0H6a3 3 0 0 1-3-3v-4" />
      <g className="scan-mark__globe" strokeWidth="1.35">
        <circle cx="16" cy="16" r="8.5" />
        <ellipse cx="16" cy="16" rx="3.7" ry="8.5" />
        <path d="M7.5 16h17" />
      </g>
      <path className="scan-mark__beam" d="M2 16h28" />
      <path className="scan-mark__tick" pathLength="1" strokeWidth="2.4" d="m9 16 4.5 4.5 9.5-10" />
    </svg>
  );
}

function Findings({ result }: { result: HomepageResult }) {
  const t = useTranslations("companyHero.scan");
  const { signals } = result;
  const count = homepageFields.filter((key) => signals[key]).length;
  return (
    <>
      <h2>{t("summary", { count, total: homepageFields.length })}</h2>
      <p className="scan-result__scope">{t("scope")}</p>
      <dl>
        {homepageFields.map((key) => (
          <div key={key} data-found={Boolean(signals[key])}>
            <dt>
              <span aria-hidden>{signals[key] ? "✓" : "–"}</span>
              {t(`fields.${key}`)}
              <small>{t(signals[key] ? "found" : "missing")}</small>
            </dt>
            <dd dir={signals[key] ? "auto" : undefined}>{signals[key] || t(`tips.${key}`)}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

export function HomepageScan({ closing = false }: { closing?: boolean } = {}) {
  const field = closing ? "harbor-url-input" : "hero-url-input";
  const prefix = closing ? "harbor-scan" : "scan";
  const t = useTranslations("companyHero.scan");
  const copy = useTranslations("companyHero.analysis");
  const scan = useDiagnosticScanContext();
  // Keep the URL native to the field. React only needs to know when
  // the visible feedback changes, not each character of the address.
  const [status, setStatus] = useState<"empty" | "editing" | "ready">("empty");
  const [invalid, setInvalid] = useState(false);
  const [host, setHost] = useState("");
  const [state, setState] = useState<ScanState>({ phase: "loading" });
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const request = useRef<AbortController | null>(null);

  useEffect(() => () => request.current?.abort(), []);

  function clearSite() {
    if (input.current) input.current.value = "";
    setInvalid(false);
    setStatus("empty");
    input.current?.focus();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const domain = scanHostname(input.current?.value ?? "");
    if (!domain) {
      setInvalid(true);
      input.current?.focus();
      return;
    }
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setHost(domain);
    setInvalid(false);
    setStatus("ready");
    setState({ phase: "loading" });
    dialog.current?.showModal();
    trackScan("start");
    try {
      const response = await fetch("/api/homepage-scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ host: domain }),
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(15_000)])
      });
      if (response.status === 429) {
        setState({ phase: "limited" });
        trackScan("limited");
        return;
      }
      if (!response.ok) throw new Error("Unavailable");
      const result: HomepageResult = await response.json();
      if (controller.signal.aborted) return;
      setState({ phase: "ready", result });
      trackScan("complete");
    } catch {
      if (controller.signal.aborted) return;
      setState({ phase: "unavailable" });
      trackScan("unavailable");
    }
  }

  return (
    <>
      <form
        className="company-scan"
        data-state={invalid ? "invalid" : status}
        onSubmit={submit}
        onClick={(event) => { if (event.target === event.currentTarget) input.current?.focus(); }}
        noValidate
      >
        <GlassReflection />
        <label className="scan-address" htmlFor={field}>
          <ScanMark />
          <input
            ref={input}
            id={field}
            type="text"
            inputMode="url"
            maxLength={2048}
            autoComplete="url"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="go"
            dir="ltr"
            aria-label={t("label")}
            aria-invalid={invalid}
            aria-describedby={`${prefix}-${invalid ? "error" : "hint"}`}
            placeholder={t("placeholder")}
            onChange={(event) => {
              const text = event.currentTarget.value;
              setInvalid(false);
              setStatus(!text ? "empty" : scanHostname(text) ? "ready" : "editing");
            }}
          />
        </label>
        <span role="status" className="sr-only">{status === "ready" ? t("ready") : ""}</span>
        {status !== "empty" && (
          <button className="scan-clear" type="button" aria-label={t("clear")} onClick={clearSite}>
            <svg aria-hidden width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
              <path d="m5 5 10 10M15 5 5 15" />
            </svg>
          </button>
        )}
        <button className="scan-submit" type="submit" aria-haspopup="dialog">
          {t("submit")}
          <svg aria-hidden width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 12h17m-7-7 7 7-7 7" />
          </svg>
        </button>
      </form>
      <div className="scan-detail">
        <span id={`${prefix}-hint`} className="sr-only">{t("hint")}</span>
        {invalid ? (
          <p className="scan-error" id={`${prefix}-error`} role="alert">{t("invalid")}</p>
        ) : (
          !closing && <div className="scan-coverage">
            <RotatingBrandSlot />
          </div>
        )}
        <a href="#sample-report" className="company-report" data-conversion="sample">
          {copy("report")} <span aria-hidden>↘</span>
        </a>
      </div>
      <dialog
        ref={dialog}
        className="scan-result"
        aria-labelledby={`${prefix}-heading`}
        data-lenis-prevent=""
        onClose={() => request.current?.abort()}
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}
      >
        <div className="scan-result__inner">
          <div className="scan-result__header">
            <p id={`${prefix}-heading`}>{t("report")} <bdi dir="ltr">{state.phase === "ready" ? state.result.host : host}</bdi></p>
            <button type="button" aria-label={t("close")} onClick={() => dialog.current?.close()}>×</button>
          </div>
          <div aria-live="polite" aria-atomic="true">
            {state.phase === "ready" ? <Findings result={state.result} /> : (
              <>
                <h2>{t(state.phase)}</h2>
                {state.phase === "loading" ? <progress aria-label={t("loading")} /> : <p>{t("retry")}</p>}
              </>
            )}
          </div>
          {state.phase !== "loading" && (
            <div className="scan-result__next">
              {state.phase === "ready" && <p>{t("next")}</p>}
              <Link
                href="/contact"
                data-conversion="review"
                data-detail="scan"
                onClick={() => scan?.runScan(host)}
              >
                {copy("cta")} <span aria-hidden>→</span>
              </Link>
              <button type="button" onClick={() => { dialog.current?.close(); input.current?.select(); }}>
                {t("again")}
              </button>
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
