import { NextResponse } from "next/server";
import { isPublicHttpsUrl, normalizeToHttpsUrl } from "@/lib/url-safety";

export const runtime = "nodejs";

const CAPTURE_TIMEOUT_MS = 9000;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 20;

const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (ipHits.get(ip) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  if (ipHits.size > 500) {
    for (const [key, timestamps] of ipHits) {
      if (timestamps.every((ts) => now - ts >= RATE_WINDOW_MS)) {
        ipHits.delete(key);
      }
    }
  }
  return false;
}

function reject(reason: string, status: number) {
  return NextResponse.json({ ok: false, reason }, { status });
}

/** Captures a real screenshot of a public https homepage — never iframes the site or reads its share image. */
export async function GET(request: Request) {
  const clientIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(clientIp)) {
    return reject("rate-limited", 429);
  }

  const { searchParams } = new URL(request.url);
  const target = normalizeToHttpsUrl(searchParams.get("url") ?? "");

  if (!target || !isPublicHttpsUrl(target)) {
    return reject("unsupported-host", 422);
  }

  const captureUrl = `https://api.microlink.io/?url=${encodeURIComponent(target.toString())}&screenshot=true&meta=false&embed=screenshot.url`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CAPTURE_TIMEOUT_MS);

  try {
    const captureResponse = await fetch(captureUrl, { signal: controller.signal });
    clearTimeout(timeout);

    const contentType = captureResponse.headers.get("content-type") ?? "";
    if (!captureResponse.ok || !contentType.startsWith("image/")) {
      return reject("capture-failed", 502);
    }

    const declaredLength = Number(captureResponse.headers.get("content-length") ?? "0");
    if (declaredLength > MAX_IMAGE_BYTES) {
      return reject("image-too-large", 502);
    }

    const image = await captureResponse.arrayBuffer();
    if (image.byteLength > MAX_IMAGE_BYTES) {
      return reject("image-too-large", 502);
    }

    return new NextResponse(image, {
      status: 200,
      headers: {
        "content-type": contentType,
        "cache-control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400"
      }
    });
  } catch {
    clearTimeout(timeout);
    return reject("capture-failed", 502);
  }
}
