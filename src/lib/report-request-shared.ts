/**
 * Report request helpers that are safe in the browser: host parsing, how the form reads
 * the server's answer, and the fallback mailto. No server code and no environment access.
 */

export const TEAM_EMAIL = "team@sailtru.com";

const HOST = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;

/** Accepts a bare host or a URL the visitor typed; returns a lower-case host or "". */
export function parseScanHost(input: unknown): string {
  if (typeof input !== "string") return "";
  let value = input.trim().toLowerCase();
  if (!value || value.length > 2048) return "";
  value = value.replace(/^[a-z][a-z0-9+.-]*:\/\//, "");
  value = value.split(/[/?#]/, 1)[0] ?? "";
  value = value.replace(/:\d+$/, "").replace(/\.$/, "");
  return HOST.test(value) ? value : "";
}

export type ReportRequestOutcome = "sent" | "invalid" | "not_sent";

/**
 * How the browser reads the server's answer. Only an explicit success counts as sent;
 * anything else (unset webhook, failed delivery, rate limit, unreadable reply) is not sent.
 */
export function readReportOutcome(status: number, body: unknown): ReportRequestOutcome {
  const record = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  if (status === 200 && record.ok === true) return "sent";
  if (status === 400 && record.error === "invalid") return "invalid";
  return "not_sent";
}

/** Prefilled mail to the team, for when the request could not be sent. */
export function reportMailto(subject: string, body: string): string {
  return `mailto:${TEAM_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
