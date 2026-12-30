import { fetchHomepage } from "@/lib/fetch-homepage";
import { recordCampaign } from "@/lib/campaign-server";
import { cookies } from "next/headers";
import { REPORT_COOKIE, cookieOptions, reportConfig, verifiedEmail } from "@/lib/freemium-session";
import { REPORT_LIFETIME, sealReport } from "@/lib/scan-snapshot";
import { scanHostname, summarizeScan, type ScanPreview } from "@/lib/homepage-scan";

export const runtime = "nodejs";

// Per-instance limits bound concurrent work and memory even without a reverse proxy.
const visitors = new Map<string, number>();
let resetAt = 0;
let pending = 0;

function limited(request: Request) {
  const now = Date.now();
  if (now >= resetAt) {
    visitors.clear();
    resetAt = now + 60_000;
  }
  const key = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const hits = visitors.get(key) || 0;
  if (pending >= 12 || hits >= 10 || visitors.size >= 1000) return true;
  visitors.set(key, hits + 1);
  return false;
}

export async function POST(request: Request) {
  const size = Number(request.headers.get("content-length"));
  if (!request.headers.get("content-type")?.startsWith("application/json") || !size || size > 1024) {
    return new Response(null, { status: 400 });
  }
  if (limited(request)) return new Response(null, { status: 429 });

  const input = await request.json().catch(() => null);
  const host = typeof input?.host === "string" && scanHostname(input.host);
  if (!host) return new Response(null, { status: 422 });

  pending++;
  try {
    const signal = AbortSignal.any([request.signal, AbortSignal.timeout(10_000)]);
    const result = await fetchHomepage(host, signal);
    const config = reportConfig();
    const id = crypto.randomUUID();
    let access: ScanPreview["access"] = "unavailable";
    if (config && request.headers.get("origin") === config.origin) {
      const token = await sealReport({ ...result, id }, config.key);
      (await cookies()).set(REPORT_COOKIE, token, { ...cookieOptions, maxAge: REPORT_LIFETIME });
      access = (await verifiedEmail()) ? "session" : "email";
    }
    if (request.headers.get("origin") === process.env.SITE_URL) await recordCampaign("scan", id);
    return Response.json({ ...summarizeScan(result), id, access }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return new Response(null, { status: 502 });
  } finally {
    pending--;
  }
}
