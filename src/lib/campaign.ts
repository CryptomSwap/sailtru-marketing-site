export const CONSENT = "st_measure";
export const ATTRIBUTION = "st_campaign";
export const WINDOW_DAYS = 30;
export const fields = ["source", "medium", "campaign", "content", "term"] as const;
export type Tags = Record<typeof fields[number], string>;
export type Touch = Tags & { landing: string; at: number };
export type Attribution = { browser: string; first: Touch; last: Touch };
export type CampaignRow = Tags & {
  visitors: number; scans: number; signups: number; converted: number;
};

// Restrict values to campaign labels. Never copy arbitrary query strings or click IDs.
export function label(value: unknown): string {
  if (typeof value !== "string") return "";
  const normalized = value.trim().toLowerCase().replace(/\s+/g, "_");
  return /^[a-z0-9][a-z0-9_.-]{0,63}$/.test(normalized) ? normalized : "";
}

function tags(raw: Partial<Tags>): Tags {
  return {
    source: label(raw.source), medium: label(raw.medium), campaign: label(raw.campaign),
    content: label(raw.content), term: label(raw.term)
  };
}

export function campaignUrl(destination: string, input: Tags) {
  try {
    const url = new URL(destination);
    if (url.origin !== "https://sailtru.com" || url.username || url.password ||
        !/^\/(en|he)(\/|$)/.test(url.pathname)) return "";
    const clean = tags(input);
    if (!clean.source || !clean.medium || !clean.campaign ||
        fields.some(k => input[k].trim() && !clean[k])) return "";
    for (const key of [...url.searchParams.keys()]) {
      if (/^(utm_|gclid$|fbclid$|msclkid$)/i.test(key)) url.searchParams.delete(key);
    }
    for (const key of fields) if (clean[key]) url.searchParams.set("utm_" + key, clean[key]);
    return url.href.length <= 1200 ? url.href : "";
  } catch { return ""; }
}

const lifetime = WINDOW_DAYS * 86400000;
const pathPattern = /^\/(?:en|he)(?:\/[a-z0-9-]+)*\/?$/;

export function readAttribution(value?: string, now = Date.now()): Attribution | null {
  if (!value || value.length > 2800) return null;
  try {
    const { browser, first, last } = JSON.parse(value);
    if (typeof browser !== "string" || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(browser)) return null;
    function touch(t: Touch): Touch | null {
      if (!Number.isSafeInteger(t.at) || t.at > now + 60000 || t.at <= now - lifetime ||
          typeof t.landing !== "string" || t.landing.length > 128 || !pathPattern.test(t.landing)) return null;
      const clean = tags(t);
      return clean.source && clean.medium ? { ...clean, at: t.at, landing: t.landing } : null;
    }
    const a = touch(first), b = touch(last);
    return a && b && a.at <= b.at ? { browser, first: a, last: b } : null;
  } catch { return null; }
}

export function attribute(url: URL, referrer: string, previous: Attribution | null, now = Date.now()): Attribution {
  const q = url.searchParams;
  let campaign = tags(Object.fromEntries(fields.map(k => [k, q.get("utm_" + k)])));
  if (!campaign.source || !campaign.medium) {
    let host = "";
    try { host = new URL(referrer).hostname.replace(/^www\./, ""); } catch { /* no referrer */ }
    let source = "direct", medium = "none";
    if (q.get("gclid") || q.get("wbraid") || q.get("gbraid")) {
      source = "google"; medium = "cpc";
    } else if (host && host !== url.hostname && !/(^|\.)sailtru\.com$/.test(host) && label(host)) {
      const engine = /^(google|bing|duckduckgo)\./.exec(host);
      source = engine?.[1] || host;
      medium = engine ? "organic" : "referral";
    } else if (previous) {
      return previous;
    }
    campaign = tags({ source, medium });
  }
  const landing = pathPattern.test(url.pathname) && url.pathname.length <= 128 ? url.pathname : "/en";
  const last = { ...campaign, landing, at: now };
  return { browser: previous?.browser ?? crypto.randomUUID(), first: previous?.first ?? last, last };
}
