"use client";

import { useEffect } from "react";

type Gtag = (command: string, eventName: string, params?: Record<string, string>) => void;

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    gtag?: Gtag;
  }
}

const EVENT_MAP: Record<string, string> = {
  email: "generate_lead",
  call: "click_to_call",
  whatsapp: "click_to_call",
  calendly: "begin_checkout",
  contact: "generate_lead"
};

/** Tracks enquiry and click-to-call when GA is present. No-ops otherwise. */
export function ConversionEvents() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const el = target.closest<HTMLElement>("[data-conversion]");
      if (!el) return;
      const kind = el.dataset.conversion ?? "";
      const eventName = EVENT_MAP[kind];
      if (!eventName) return;
      window.dataLayer = window.dataLayer ?? [];
      window.dataLayer.push({
        event: eventName,
        conversion_kind: kind
      });
      window.gtag?.("event", eventName, {
        conversion_kind: kind,
        transport_type: "beacon"
      });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
