"use client";

import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useLocale } from "next-intl";
import { usePathname } from "next/navigation";
import { attribute, ATTRIBUTION, CONSENT, readAttribution, WINDOW_DAYS } from "@/lib/campaign";
import { cookie, measure } from "@/lib/measurement";
import { GoogleTag } from "./google-tag";
import { MetaPixel } from "./meta-pixel";
import { MetaPixelRouteViews } from "./meta-pixel-route-views";
import "./measurement.css";

function save(key: string, value: string, seconds: number, domain = "") {
  document.cookie = key + "=" + encodeURIComponent(value) + "; Path=/; SameSite=Lax; Max-Age=" + seconds +
    (location.protocol === "https:" ? "; Secure" : "") + (domain ? "; Domain=" + domain : "");
}

let started = false;
function start() {
  if (started) return;
  started = true;
  const now = Date.now();
  const record = attribute(new URL(location.href), document.referrer, readAttribution(cookie(ATTRIBUTION), now), now);
  const remaining = WINDOW_DAYS * 86400 - Math.floor((now - record.first.at) / 1000);
  save(ATTRIBUTION, JSON.stringify(record), remaining);
  void fetch("/api/campaign-visit", { method: "POST", keepalive: true }).catch(() => {});
  // The published container already handles the initial GA view and history changes.
  window.dataLayer ??= [];
  window.dataLayer.push({ "gtm.start": now, event: "gtm.js" });
  window.gtag ??= function () {
    // gtag's command queue requires the native arguments object.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments as unknown as Record<string, unknown>);
  };
}

function subscribe(update: () => void) {
  const check = () => {
    if (started && choice() !== "yes") location.reload();
    else update();
  };
  window.addEventListener("st-consent", update);
  window.addEventListener("focus", check);
  window.addEventListener("pageshow", check);
  return () => {
    window.removeEventListener("st-consent", update);
    window.removeEventListener("focus", check);
    window.removeEventListener("pageshow", check);
  };
}
const choice = () => cookie(CONSENT) || "ask";
let viewed = "";

function CookieIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" width="32" height="32" fill="currentColor">
      <path d="M15.5 3a13 13 0 1 0 13.4 13.5 6 6 0 0 1-6.6-5.7A7 7 0 0 1 15.5 3Z"
        fill="var(--cookie-mint)" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="10" cy="12" r="1.8" /><circle cx="17" cy="16" r="1.5" />
      <circle cx="10.5" cy="21" r="1.5" /><circle cx="20.5" cy="22" r="1.9" />
      <circle cx="22" cy="4" r="1.6" /><circle cx="28" cy="9.5" r="1.9" />
    </svg>
  );
}

const CookieSettingsContext = createContext<((trigger: HTMLButtonElement) => void) | null>(null);

export function CookieSettings() {
  const open = useContext(CookieSettingsContext);
  const he = useLocale() === "he";
  if (!open) return null;
  return (
    <button type="button" className="st-cookie-link" onClick={event => open(event.currentTarget)}>
      {he ? "הגדרות עוגיות" : "Cookie settings"}
    </button>
  );
}

export function Measurement({ children }: { children: ReactNode }) {
  const he = useLocale() === "he";
  const path = usePathname();
  const consent = useSyncExternalStore(subscribe, choice, () => "loading");
  const [panel, setPanel] = useState<"auto" | "open" | "closed">("auto");
  const trigger = useRef<HTMLButtonElement | null>(null);
  const notice = useRef<HTMLElement>(null);
  const expanded = panel === "open" || (panel === "auto" && consent === "ask");
  useEffect(() => {
    // Don't steal focus on arrival. Keep it on the controls after an explicit action.
    if (panel === "open") notice.current?.focus({ preventScroll: true });
    if (panel === "closed") {
      trigger.current?.focus({ preventScroll: true });
      trigger.current = null;
    }
  }, [panel]);
  const enabled = consent === "yes";
  useEffect(() => {
    if (!enabled) return;
    start();
    if (viewed !== path && path.endsWith("/dashboard")) measure("report_viewed");
    viewed = path;
  }, [enabled, path]);

  function decide(allow: boolean) {
    save(CONSENT, allow ? "yes" : "no", 180 * 86400);
    if (!allow) {
      save(ATTRIBUTION, "", 0);
      if (enabled) {
        window.fbq?.("consent", "revoke");
        for (const part of document.cookie.split("; ")) {
          const key = part.split("=")[0];
          if (/^(_ga($|_)|_fbp$|_fbc$|_gcl_)/.test(key)) {
            save(key, "", 0);
            save(key, "", 0, "sailtru.com");
          }
        }
        location.reload();
        return;
      }
    }
    setPanel("closed");
    window.dispatchEvent(new Event("st-consent"));
  }

  function openSettings(button: HTMLButtonElement) {
    trigger.current = button;
    if (expanded) notice.current?.focus({ preventScroll: true });
    else setPanel("open");
  }

  const settings = he ? "הגדרות עוגיות" : "Cookie settings";
  return <>
    <CookieSettingsContext.Provider value={openSettings}>{children}</CookieSettingsContext.Provider>
    {enabled && <><GoogleTag /><MetaPixel /><MetaPixelRouteViews /></>}
    {expanded && (
      <aside className="st-consent" ref={notice} tabIndex={-1} aria-label={settings}
        aria-describedby="st-consent-description" data-lenis-prevent
        onKeyDown={event => { if (event.key === "Escape") setPanel("closed"); }}>
        <div className="st-consent__heading">
          <CookieIcon />
          <h2>{he ? "עוגיות לבחירתך" : "Optional cookies"}</h2>
          <button type="button" className="st-consent__close" onClick={() => setPanel("closed")}
            aria-label={he ? "סגירה ללא שינוי" : "Close without changes"}>
            <svg aria-hidden="true" viewBox="0 0 20 20" width="20" height="20" fill="none"
              stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
              <path d="m5 5 10 10M15 5 5 15" />
            </svg>
          </button>
        </div>
        <details>
          <summary>
            <span id="st-consent-description">{he
              ? "אנחנו משתמשים בעוגיות לניתוח התנועה באתר ולמדידת ביצועי מודעות."
              : "We use cookies to analyze traffic and measure ad performance."}</span>{" "}
            <span className="st-consent__more">{he ? "פרטים" : "Details"}</span>
            <span className="st-consent__less">{he ? "פחות פרטים" : "Show less"}</span>
          </summary>
          <p>{he
            ? "אנחנו משתמשים ב־Google Analytics וב־Meta. נשמור את מקור הביקור ל־30 יום ונקשר אותו לחשבון בעת ההרשמה."
            : "We use Google Analytics and Meta. We keep your traffic source for 30 days and link it to your account at signup."}</p>
        </details>
        <div className="st-consent__actions">
          <button type="button" onClick={() => decide(false)}>{he ? "דחייה" : "Decline"}</button>
          <button type="button" className="st-consent__accept" onClick={() => decide(true)}>{he ? "אישור" : "Accept"}</button>
        </div>
      </aside>
    )}
  </>;
}
