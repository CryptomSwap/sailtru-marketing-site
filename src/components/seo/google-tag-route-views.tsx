"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    gtag?: (...args: unknown[]) => void;
  }
}

/** Extra page_view hits for App Router client navigations. First view is the head snippet. */
export function GoogleTagRouteViews() {
  const pathname = usePathname();
  const skipInitial = useRef(true);

  useEffect(() => {
    if (skipInitial.current) {
      skipInitial.current = false;
      return;
    }
    const payload = { event: "page_view", page_path: pathname };
    window.dataLayer = window.dataLayer ?? [];
    window.dataLayer.push(payload);
    window.gtag?.("event", "page_view", { page_path: pathname });
  }, [pathname]);

  return null;
}
