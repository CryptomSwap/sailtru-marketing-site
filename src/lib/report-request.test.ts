/**
 * Report requests: delivery to LEAD_WEBHOOK_URL (set, unset, failing), validation, rate
 * limiting, the browser's reading of the answer, and honest copy in EN and HE.
 *
 * Run: node --test --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/lib/report-request.test.ts
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import test from "node:test";
import {
  handleReportRequest,
  parseReportRequest,
  parseScanHost,
  RateLimiter,
  readReportOutcome,
  reportMailto,
} from "./report-request.ts";

const NOW = new Date("2026-12-11T09:30:00.000Z");
const VALID = { email: "Owner@Example.co.il ", host: "example.co.il", locale: "he" };

type Received = { method?: string; contentType?: string; body: unknown };

/** A local webhook that records what it receives and answers with `respond`. */
async function webhook(respond: (res: ServerResponse) => void) {
  const received: Received[] = [];
  const server = createServer((req: IncomingMessage, res: ServerResponse) => {
    let raw = "";
    req.on("data", (chunk) => (raw += chunk));
    req.on("end", () => {
      received.push({ method: req.method, contentType: req.headers["content-type"], body: JSON.parse(raw) });
      respond(res);
    });
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;
  return {
    url: `http://127.0.0.1:${port}/hook/secret-token`,
    received,
    close: () =>
      new Promise<void>((resolve) => {
        server.closeAllConnections();
        server.close(() => resolve());
      }),
  };
}

function post(body: unknown, ip = "203.0.113.7") {
  return new Request("https://sailtru.com/api/report-request", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": `${ip}, 10.0.0.1` },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

function options(env: Record<string, string | undefined>, extra: { timeoutMs?: number; limiter?: RateLimiter } = {}) {
  const logs: string[] = [];
  return {
    logs,
    opts: {
      env,
      limiter: extra.limiter ?? new RateLimiter(100, 60_000),
      now: () => NOW,
      timeoutMs: extra.timeoutMs,
      log: (message: string) => logs.push(message),
    },
  };
}

async function readBody(response: Response) {
  const text = await response.text();
  return { text, json: JSON.parse(text) as unknown };
}

test("variable set: the webhook receives email, host, locale and time, and the visitor sees sent", async () => {
  const hook = await webhook((res) => res.writeHead(200).end("ok"));
  try {
    const { opts } = options({ LEAD_WEBHOOK_URL: hook.url });
    const response = await handleReportRequest(post(VALID), opts);
    const { text, json } = await readBody(response);

    assert.equal(response.status, 200);
    assert.deepEqual(json, { ok: true });
    assert.equal(readReportOutcome(response.status, json), "sent");
    assert.equal(hook.received.length, 1);
    assert.equal(hook.received[0].method, "POST");
    assert.equal(hook.received[0].contentType, "application/json");
    assert.deepEqual(hook.received[0].body, {
      email: "owner@example.co.il",
      host: "example.co.il",
      locale: "he",
      time: "2026-12-11T09:30:00.000Z",
    });
    assert.ok(!text.includes(hook.url) && !text.includes("secret-token"), "webhook URL must not reach the browser");
  } finally {
    await hook.close();
  }
});

test("variable unset: not sent, nothing delivered, no success", async () => {
  let called = false;
  for (const env of [{}, { LEAD_WEBHOOK_URL: "" }, { LEAD_WEBHOOK_URL: "   " }, { LEAD_WEBHOOK_URL: "not a url" }]) {
    const { opts, logs } = options(env);
    const response = await handleReportRequest(post(VALID), {
      ...opts,
      fetch: (async () => {
        called = true;
        return new Response("ok");
      }) as typeof fetch,
    });
    const { json } = await readBody(response);
    assert.equal(response.status, 503);
    assert.deepEqual(json, { ok: false, error: "not_configured" });
    assert.equal(readReportOutcome(response.status, json), "not_sent");
    assert.match(logs.join("\n"), /LEAD_WEBHOOK_URL is not set/);
  }
  assert.equal(called, false);
});

test("delivery failing (error status): not sent, URL not exposed or logged", async () => {
  const hook = await webhook((res) => res.writeHead(500).end("boom"));
  try {
    const { opts, logs } = options({ LEAD_WEBHOOK_URL: hook.url });
    const response = await handleReportRequest(post(VALID), opts);
    const { text, json } = await readBody(response);
    assert.equal(hook.received.length, 1, "the attempt reached the webhook");
    assert.equal(response.status, 502);
    assert.deepEqual(json, { ok: false, error: "delivery_failed" });
    assert.equal(readReportOutcome(response.status, json), "not_sent");
    assert.ok(!text.includes("secret-token"));
    assert.ok(!logs.join("\n").includes("secret-token"));
    assert.match(logs.join("\n"), /status_500/);
  } finally {
    await hook.close();
  }
});

test("delivery failing (timeout): gives up after the timeout and reports not sent", async () => {
  const hook = await webhook(() => {
    /* never answers */
  });
  try {
    const { opts, logs } = options({ LEAD_WEBHOOK_URL: hook.url }, { timeoutMs: 150 });
    const started = Date.now();
    const response = await handleReportRequest(post(VALID), opts);
    const { json } = await readBody(response);
    assert.ok(Date.now() - started < 3000, "request did not hang");
    assert.equal(response.status, 502);
    assert.equal(readReportOutcome(response.status, json), "not_sent");
    assert.match(logs.join("\n"), /timeout/);
  } finally {
    await hook.close();
  }
});

test("delivery failing (unreachable): not sent", async () => {
  const hook = await webhook((res) => res.end());
  const url = hook.url;
  await hook.close();
  const { opts } = options({ LEAD_WEBHOOK_URL: url });
  const response = await handleReportRequest(post(VALID), opts);
  const { json } = await readBody(response);
  assert.equal(response.status, 502);
  assert.equal(readReportOutcome(response.status, json), "not_sent");
});

test("invalid input is rejected before any delivery", async () => {
  let called = false;
  const fakeFetch = (async () => {
    called = true;
    return new Response("ok");
  }) as typeof fetch;
  const bad = [
    "not json",
    "x".repeat(5000),
    [],
    { ...VALID, email: "nope" },
    { ...VALID, email: `${"a".repeat(200)}@example.com` },
    { ...VALID, email: "a@b.com\nBcc: x@y.com" },
    { ...VALID, host: "" },
    { ...VALID, host: "localhost" },
    { ...VALID, host: "<script>.com" },
    { ...VALID, locale: "fr" },
    { email: VALID.email, host: VALID.host },
  ];
  for (const body of bad) {
    const { opts } = options({ LEAD_WEBHOOK_URL: "https://hooks.example.com/x" });
    const response = await handleReportRequest(post(body), { ...opts, fetch: fakeFetch });
    const { json } = await readBody(response);
    assert.equal(response.status, 400, `rejected: ${JSON.stringify(body).slice(0, 60)}`);
    assert.equal(readReportOutcome(response.status, json), "invalid");
  }
  assert.equal(called, false);
});

test("host parsing accepts what people type in the box", () => {
  assert.equal(parseScanHost("https://www.Example.com/path?q=1"), "www.example.com");
  assert.equal(parseScanHost("example.com:8080"), "example.com");
  assert.equal(parseScanHost("example.com."), "example.com");
  assert.equal(parseScanHost("not a site"), "");
  assert.equal(parseScanHost(42), "");
  assert.deepEqual(parseReportRequest(VALID), { email: "owner@example.co.il", host: "example.co.il", locale: "he" });
});

test("rate limit: too many requests from one IP are refused and not delivered", async () => {
  let deliveries = 0;
  const fakeFetch = (async () => {
    deliveries += 1;
    return new Response("ok");
  }) as typeof fetch;
  const limiter = new RateLimiter(3, 60_000);
  const { opts } = options({ LEAD_WEBHOOK_URL: "https://hooks.example.com/x" }, { limiter });
  const statuses: number[] = [];
  for (let i = 0; i < 5; i += 1) statuses.push((await handleReportRequest(post(VALID), { ...opts, fetch: fakeFetch })).status);
  assert.deepEqual(statuses, [200, 200, 200, 429, 429]);
  assert.equal(deliveries, 3);

  const other = await handleReportRequest(post(VALID, "198.51.100.2"), { ...opts, fetch: fakeFetch });
  assert.equal(other.status, 200, "another IP is unaffected");

  const limited = await handleReportRequest(post(VALID), { ...opts, fetch: fakeFetch });
  assert.equal(readReportOutcome(limited.status, await limited.json()), "not_sent");

  const later = await handleReportRequest(post(VALID), { ...opts, fetch: fakeFetch, now: () => new Date(NOW.getTime() + 61_000) });
  assert.equal(later.status, 200, "the window resets");
});

test("rate limiter memory stays bounded", () => {
  const limiter = new RateLimiter(1, 60_000, 10);
  for (let i = 0; i < 1000; i += 1) assert.equal(limiter.take(`ip-${i}`, 0), true);
  assert.ok((limiter as unknown as { hits: Map<string, unknown> }).hits.size <= 10);
});

test("the browser shows success only for an explicit 200 ok:true", () => {
  assert.equal(readReportOutcome(200, { ok: true }), "sent");
  assert.equal(readReportOutcome(200, { ok: false }), "not_sent");
  assert.equal(readReportOutcome(200, null), "not_sent");
  assert.equal(readReportOutcome(200, "ok"), "not_sent");
  assert.equal(readReportOutcome(201, { ok: true }), "not_sent");
  assert.equal(readReportOutcome(503, { ok: false, error: "not_configured" }), "not_sent");
  assert.equal(readReportOutcome(502, { ok: false, error: "delivery_failed" }), "not_sent");
  assert.equal(readReportOutcome(429, { ok: false, error: "rate_limited" }), "not_sent");
  assert.equal(readReportOutcome(500, null), "not_sent");
  assert.equal(readReportOutcome(400, { ok: false, error: "invalid" }), "invalid");
});

test("fallback mailto goes to team@sailtru.com and is prefilled", () => {
  const href = reportMailto("Report request: example.com", "Please prepare a report on example.com.\nReply to: a@b.com");
  const url = new URL(href);
  assert.equal(url.protocol, "mailto:");
  assert.equal(url.pathname, "team@sailtru.com");
  assert.equal(url.searchParams.get("subject"), "Report request: example.com");
  assert.match(url.searchParams.get("body") ?? "", /example\.com[\s\S]*a@b\.com/);
});

// --- Copy and flow honesty -------------------------------------------------------------

type Messages = Record<string, unknown>;
const messages = (locale: string) =>
  JSON.parse(readFileSync(new URL(`../messages/${locale}.json`, import.meta.url), "utf8")) as Messages;

function pick(obj: Messages, path: string): unknown {
  return path.split(".").reduce<unknown>((node, key) => (node as Messages | undefined)?.[key], obj);
}

function strings(node: unknown, prefix: string): [string, string][] {
  if (typeof node === "string") return [[prefix, node]];
  if (node && typeof node === "object") {
    return Object.entries(node).flatMap(([key, value]) => strings(value, `${prefix}.${key}`));
  }
  return [];
}

/** Every message the website box, the request form and the page after it can show. */
const FLOW_KEYS = ["hero.urlScan", "hero.mobile.cta", "hero.mobile.credibility", "reportRequest"];

/** Words that say or imply a check ran, or that show results. */
const CLAIMS: Record<string, RegExp[]> = {
  en: [/scan/i, /\bcheck/i, /finding/i, /result/i, /score/i, /analy[sz]/i, /complete/i, /audit/i, /sample/i, /%/, /\d/],
  he: [/סריק|נסרק|סורק/, /בדיק|נבדק|בודק|לבדוק/, /ממצא/, /תוצא/, /ציון/, /ניתוח|ניתחנו/, /הושלם/, /דוגמה/, /%/, /\d/],
};

for (const locale of ["en", "he"]) {
  test(`${locale}: no text in the request flow claims a check ran or shows results`, () => {
    const all = messages(locale);
    const entries = FLOW_KEYS.flatMap((key) => strings(pick(all, key), key));
    assert.ok(entries.length >= 25, `flow copy found (${entries.length})`);
    const offenders = entries.filter(([, text]) => CLAIMS[locale].some((pattern) => pattern.test(text)));
    assert.deepEqual(offenders, []);
    assert.equal(pick(all, "freemium"), undefined, "old preview/finding copy is gone");
  });

  test(`${locale}: the flow says it is a request the team prepares, and states when it was not sent`, () => {
    const gate = pick(messages(locale), "reportRequest.gate") as Record<string, string>;
    const team = locale === "en" ? /team/i : /צוות/;
    const notSent = locale === "en" ? /not sent/i : /לא נשלח/;
    assert.match(gate.body, team);
    assert.match(gate.bodyNoHost, team);
    assert.match(gate.sentBody, team);
    assert.match(gate.notSentTitle, notSent);
  });
}

test("the flow's components no longer render sample findings or a fake scan", () => {
  const root = new URL("../", import.meta.url);
  const files = [
    "components/sections/home-v2/hero-scan-sequence.tsx",
    "components/sections/home-v2/scan-login-gate.tsx",
    "app/[locale]/login/page.tsx",
    "app/[locale]/dashboard/page.tsx",
  ];
  for (const file of files) {
    const source = readFileSync(new URL(file.replace("[", "%5B").replace("]", "%5D"), root), "utf8");
    assert.doesNotMatch(source, /diagnostics|HeroAnalysisVisual|SignalChips|IntelPanel|cards|setTimeout/, file);
  }
  const gate = readFileSync(new URL("components/sections/home-v2/scan-login-gate.tsx", root), "utf8");
  assert.doesNotMatch(gate, /LEAD_WEBHOOK_URL|process\.env/, "the webhook URL is server-only");
  assert.doesNotMatch(gate, /@\/lib\/report-request"/, "browser code imports only the shared helpers");
  const shared = readFileSync(new URL("lib/report-request-shared.ts", root), "utf8");
  assert.doesNotMatch(shared, /LEAD_WEBHOOK_URL|process\.env|import /, "shared helpers stay free of server code");
  const route = readFileSync(new URL("app/api/report-request/route.ts", root), "utf8");
  assert.match(route, /handleReportRequest\(request, \{ env: process\.env/);
});
