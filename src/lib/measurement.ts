import { CONSENT } from "./campaign";

export function cookie(name: string) {
  try {
    const part = document.cookie.split("; ").find(c => c.startsWith(name + "="));
    return part && decodeURIComponent(part.slice(name.length + 1));
  } catch { return undefined; }
}

export function measure(event: string, params: Record<string, string> = {}) {
  if (cookie(CONSENT) !== "yes") return;
  window.gtag?.("event", event, { ...params, send_to: "G-SX2BQVH97G" });
}
