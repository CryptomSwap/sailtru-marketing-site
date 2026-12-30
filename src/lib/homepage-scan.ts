export const homepageFields = ["title", "description", "heading", "schema"] as const;
export type HomepageSignals = Record<(typeof homepageFields)[number], string>;
export type HomepageResult = {
  host: string;
  signals: HomepageSignals;
  canonical: string;
  language: string;
  noindex: boolean;
  images: number;
  missingAlt: number;
};

export type ScanPreview = {
  host: string;
  id: string;
  total: number;
  issues: number;
  first: ReturnType<typeof homepageChecks>[number];
  access: "email" | "session" | "unavailable";
};

// Prioritize explicit restrictions, then missing page content and metadata.
// A passing check means the element was present, not that it was accurate.
export function homepageChecks(page: HomepageResult) {
  const { signals, canonical, language, noindex, images, missingAlt } = page;
  return [
    { key: "index", issue: noindex, evidence: noindex ? "noindex" : "" },
    ...homepageFields.map(key => ({ key, issue: !signals[key], evidence: signals[key] })),
    { key: "canonical", issue: !canonical, evidence: canonical },
    { key: "language", issue: !language, evidence: language },
    { key: "images", issue: missingAlt > 0, evidence: images ? `${images - missingAlt} / ${images}` : "" },
  ] as const;
}

export function summarizeScan(page: HomepageResult) {
  const checks = homepageChecks(page);
  const issues = checks.filter(check => check.issue);
  return {
    host: page.host,
    total: checks.length,
    issues: issues.length,
    first: issues[0] ?? checks[1],
  };
}

/** Only the public domain is needed. Never forward pasted paths, queries or fragments. */
export function scanHostname(input: string): string | null {
  const text = input.trim();
  if (!text || text.length > 2048 || /[\s\\]/.test(text)) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(text) ? text : "https://" + text);
    const host = url.hostname.replace(/\.$/, "");
    if (url.username || url.password || url.port || host.length > 253) return null;
    if (!/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]+$/.test(host)) return null;
    if (/\.(?:localhost|local|internal|test|invalid|example|lan|home|onion)$/.test(host)) return null;
    return host;
  } catch {
    return null;
  }
}
