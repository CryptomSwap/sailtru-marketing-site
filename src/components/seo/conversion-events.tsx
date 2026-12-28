"use client";

import { useEffect } from "react";

const EVENT_MAP: Record<string, string> = {
  email: "email_click",
  call: "click_to_call",
  whatsapp: "whatsapp_click",
  calendly: "booking_click",
  contact: "contact_click",
  review: "review_request_click",
  project: "project_enquiry_click",
  work: "client_work_click",
  sample: "sample_report_click",
  finding: "sample_finding_select"
};

/** Clicks express intent. Lead and booking confirmations belong to the receiving system. */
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
      // GTM consumes one event per action. Never include form contents or outbound URLs.
      window.dataLayer = window.dataLayer ?? [];
      window.dataLayer.push({
        event: eventName,
        conversion_kind: kind,
        ...(el.dataset.detail ? { selection: el.dataset.detail } : {})
      });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
