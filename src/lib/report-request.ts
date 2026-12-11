/**
 * Report requests from the homepage website box.
 *
 * The site does not run a check. A visitor leaves a website and an email, the server
 * forwards that request as JSON to the webhook in LEAD_WEBHOOK_URL, and the team prepares
 * the report by hand. The webhook URL is read on the server only and never sent to the
 * browser or written to a response.
 *
 * No Next.js imports here, so Node's test runner can load this file directly.
 * Browser code imports ./report-request-shared.ts only, so none of this reaches the client.
 */

import { parseScanHost } from "./report-request-shared.ts";

export { parseScanHost, readReportOutcome, reportMailto, TEAM_EMAIL, type ReportRequestOutcome } from "./report-request-shared.ts";

export const REPORT_LOCALES = ["en", "he"] as const;
export type ReportLocale = (typeof REPORT_LOCALES)[number];

export type ReportRequest = {
  email: string;
  host: string;
  locale: ReportLocale;
};

/** What the webhook receives. */
export type ReportRequestPayload = ReportRequest & {
  /** ISO 8601 time the server accepted the request. */
  time: string;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_EMAIL_LENGTH = 200;
const MAX_BODY_LENGTH = 2048;
export const DEFAULT_TIMEOUT_MS = 5000;

export function parseEmail(input: unknown): string {
  if (typeof input !== "string") return "";
  const email = input.trim().toLowerCase();
  if (email.length > MAX_EMAIL_LENGTH || !EMAIL.test(email)) return "";
  return email;
}

export function isReportLocale(value: unknown): value is ReportLocale {
  return typeof value === "string" && (REPORT_LOCALES as readonly string[]).includes(value);
}

export function parseReportRequest(body: unknown): ReportRequest | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const record = body as Record<string, unknown>;
  const email = parseEmail(record.email);
  const host = parseScanHost(record.host);
  if (!email || !host || !isReportLocale(record.locale)) return null;
  return { email, host, locale: record.locale };
}

/** Only http(s) URLs count as configured. Anything else is treated as unset. */
export function readWebhookUrl(env: Record<string, string | undefined>): URL | null {
  const raw = env.LEAD_WEBHOOK_URL?.trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    return url.protocol === "https:" || url.protocol === "http:" ? url : null;
  } catch {
    return null;
  }
}

export type DeliveryResult = { ok: true } | { ok: false; reason: "timeout" | "network" | `status_${number}` };

export async function deliverReportRequest(
  url: URL,
  payload: ReportRequestPayload,
  options: { fetch?: typeof fetch; timeoutMs?: number } = {}
): Promise<DeliveryResult> {
  const doFetch = options.fetch ?? fetch;
  try {
    const response = await doFetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
      redirect: "error",
      signal: AbortSignal.timeout(options.timeoutMs ?? DEFAULT_TIMEOUT_MS),
    });
    // Drain the body so the connection is released; the content is not used.
    await response.arrayBuffer().catch(() => undefined);
    return response.ok ? { ok: true } : { ok: false, reason: `status_${response.status}` };
  } catch (error) {
    const name = error instanceof Error ? error.name : "";
    return { ok: false, reason: name === "TimeoutError" || name === "AbortError" ? "timeout" : "network" };
  }
}

/** Fixed-window limit per key (client IP). Per server instance; enough to stop casual floods. */
export class RateLimiter {
  private readonly hits = new Map<string, { count: number; resetAt: number }>();
  private readonly limit: number;
  private readonly windowMs: number;
  private readonly maxKeys: number;

  constructor(limit: number, windowMs: number, maxKeys = 5000) {
    this.limit = limit;
    this.windowMs = windowMs;
    this.maxKeys = maxKeys;
  }

  /** Records one attempt; returns false when the key is over its limit. */
  take(key: string, now: number): boolean {
    const entry = this.hits.get(key);
    if (!entry || entry.resetAt <= now) {
      if (this.hits.size >= this.maxKeys) this.prune(now);
      this.hits.set(key, { count: 1, resetAt: now + this.windowMs });
      return true;
    }
    entry.count += 1;
    return entry.count <= this.limit;
  }

  private prune(now: number) {
    for (const [key, entry] of this.hits) if (entry.resetAt <= now) this.hits.delete(key);
    // Still full: drop the oldest keys rather than grow without bound.
    while (this.hits.size >= this.maxKeys) {
      const oldest = this.hits.keys().next().value;
      if (oldest === undefined) break;
      this.hits.delete(oldest);
    }
  }
}

export function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip")?.trim() || "unknown";
}

/** Response body the browser sees. Never contains the webhook URL. */
export type ReportRequestResponse =
  | { ok: true }
  | { ok: false; error: "invalid" | "rate_limited" | "not_configured" | "delivery_failed" };

export type HandlerOptions = {
  env: Record<string, string | undefined>;
  limiter: RateLimiter;
  fetch?: typeof fetch;
  now?: () => Date;
  timeoutMs?: number;
  log?: (message: string) => void;
};

function reply(body: ReportRequestResponse, status: number) {
  return Response.json(body, { status, headers: { "cache-control": "no-store" } });
}

export async function handleReportRequest(request: Request, options: HandlerOptions): Promise<Response> {
  const now = options.now?.() ?? new Date();
  const log = options.log ?? ((message: string) => console.error(message));

  if (!options.limiter.take(clientKey(request), now.getTime())) {
    return reply({ ok: false, error: "rate_limited" }, 429);
  }

  let body: unknown;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY_LENGTH) return reply({ ok: false, error: "invalid" }, 400);
    body = JSON.parse(text);
  } catch {
    return reply({ ok: false, error: "invalid" }, 400);
  }

  const input = parseReportRequest(body);
  if (!input) return reply({ ok: false, error: "invalid" }, 400);

  const url = readWebhookUrl(options.env);
  if (!url) {
    log("report request not sent: LEAD_WEBHOOK_URL is not set");
    return reply({ ok: false, error: "not_configured" }, 503);
  }

  const result = await deliverReportRequest(
    url,
    { ...input, time: now.toISOString() },
    { fetch: options.fetch, timeoutMs: options.timeoutMs }
  );
  if (!result.ok) {
    log(`report request not sent: webhook delivery failed (${result.reason})`);
    return reply({ ok: false, error: "delivery_failed" }, 502);
  }
  return reply({ ok: true }, 200);
}
