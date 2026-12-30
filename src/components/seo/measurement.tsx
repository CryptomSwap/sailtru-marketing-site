"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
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

export function Measurement() {
  const he = useLocale() === "he";
  const path = usePathname();
  const consent = useSyncExternalStore(subscribe, choice, () => "loading");
  const [open, setOpen] = useState(false);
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
    setOpen(false);
    window.dispatchEvent(new Event("st-consent"));
  }

  if (consent === "loading") return null;
  const settings = he ? "הגדרות עוגיות" : "Cookie settings";
  return <>
    {enabled && <><GoogleTag /><MetaPixel /><MetaPixelRouteViews /></>}
    {open || consent === "ask" ? (
      <aside className="st-consent" aria-label={settings}>
        <p>{he
          ? "אפשר להשתמש בעוגיות של Google Analytics ו־Meta למדידת פרסום ושימוש באתר? נשמור את מקור הביקור ל־30 יום ונקשר אותו לחשבון בעת ההרשמה. הסריקה זמינה גם ללא אישור."
          : "May we use Google Analytics and Meta cookies to measure ads and site activity? We remember your traffic source for 30 days and link it to your account at signup. You can scan without accepting."}</p>
        <button onClick={() => decide(false)}>{he ? "דחייה" : "Decline"}</button>
        <button onClick={() => decide(true)}>{he ? "אישור" : "Accept"}</button>
      </aside>
    ) : <button className="st-cookie-settings" onClick={() => setOpen(true)}>{settings}</button>}
  </>;
}
