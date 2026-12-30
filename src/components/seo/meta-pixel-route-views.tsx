"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

/** Extra PageViews for App Router client navigations. First view is sent from the head snippet. */
export function MetaPixelRouteViews() {
  const pathname = usePathname();
  const previous = useRef(pathname);

  useEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    window.fbq?.("track", "PageView");
  }, [pathname]);

  return null;
}
