export const homepageFields = ["title", "description", "heading", "schema"] as const;
export type HomepageSignals = Record<(typeof homepageFields)[number], string>;
export type HomepageResult = { host: string; signals: HomepageSignals };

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
