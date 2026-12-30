import { cookies } from "next/headers";
import { ACCESS_COOKIE, cookieOptions, emailAuth, readReport, reportConfig } from "@/lib/freemium-session";
import { REPORT_LIFETIME } from "@/lib/scan-snapshot";
import { recordCampaign } from "@/lib/campaign-server";

function reply(status: number) {
  return new Response(null, { status, headers: { "Cache-Control": "private, no-store" } });
}

// Bound per-instance requests in addition to the provider's OTP limits.
const attempts = new Map<string, number>();
let resetAt = 0;
export async function POST(request: Request) {
  const config = reportConfig();
  if (!config) return reply(503);
  if (request.headers.get("origin") !== config.origin) return reply(403);
  const size = Number(request.headers.get("content-length"));
  if (!request.headers.get("content-type")?.startsWith("application/json") || !size || size > 1024) return reply(400);

  const input = await request.json().catch(() => null);
  const email = typeof input?.email === "string" ? input.email.trim().toLowerCase() : "";
  if (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reply(400);
  const { code, id } = input;
  const verifying = code !== undefined;
  if (verifying && (typeof code !== "string" || !/^\d{6}$/.test(code))) return reply(400);
  const report = await readReport();
  if (!report || report.id !== id) return reply(409);

  if (Date.now() >= resetAt) {
    attempts.clear();
    resetAt = Date.now() + 60000;
  }
  const key = String(verifying) + ":" + (request.headers.get("x-forwarded-for")?.split(",")[0] || "unknown");
  const count = attempts.get(key) ?? 0;
  if (count >= (verifying ? 8 : 3) || attempts.size >= 1000) return reply(429);
  attempts.set(key, count + 1);

  try {
    const auth = emailAuth(config);
    if (!verifying) {
      const { error } = await auth.signInWithOtp({ email });
      return reply(!error ? 204 : error.status === 429 ? 429 : 503);
    }
    const started = Date.now();
    const { data, error } = await auth.verifyOtp({ email, token: code, type: "email" });
    if (error?.status === 429) return reply(429);
    if (!data.session || !data.user?.email_confirmed_at || data.user.email?.toLowerCase() !== email) return reply(401);
    (await cookies()).set(ACCESS_COOKIE, data.session.access_token, {
      ...cookieOptions, maxAge: Math.min(REPORT_LIFETIME, data.session.expires_in)
    });
    // Confirmation happens at first OTP verification. Account creation can be much earlier.
    const response = reply(204);
    const confirmed = Date.parse(data.user.email_confirmed_at);
    if (confirmed >= started - 2000 && confirmed <= Date.now() + 2000) {
      await recordCampaign("signup", data.user.id);
      response.headers.set("X-Sailtru-Signup", "1");
    }
    return response;
  } catch {
    return reply(503);
  }
}
