import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import { openReport } from "./scan-snapshot";

export const REPORT_COOKIE = "sailtru_scan";
export const ACCESS_COOKIE = "sailtru_access";
export const cookieOptions = {
  httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/"
};

export function reportConfig() {
  const url = process.env.SUPABASE_URL;
  const publishable = process.env.SUPABASE_PUBLISHABLE_KEY;
  const origin = process.env.SITE_URL;
  const key = Buffer.from(process.env.SCAN_COOKIE_KEY || "", "base64");
  if (!url || !publishable?.startsWith("sb_publishable_") || !origin || key.length !== 32) return null;
  if (process.env.NODE_ENV === "production" && (!url.startsWith("https://") || !origin.startsWith("https://"))) return null;
  return { url, publishable, origin, key };
}

export function emailAuth(config: NonNullable<ReturnType<typeof reportConfig>>) {
  return createClient(config.url, config.publishable, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (url, options) => fetch(url, { ...options, cache: "no-store", signal: AbortSignal.timeout(10000) }) },
  }).auth;
}

export async function readReport() {
  const config = reportConfig();
  const token = (await cookies()).get(REPORT_COOKIE)?.value;
  return config && token ? openReport(token, config.key) : null;
}

export async function verifiedEmail() {
  const config = reportConfig();
  const access = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!config || !access) return null;
  try {
    const { data: { user }, error } = await emailAuth(config).getUser(access);
    return !error && user?.email_confirmed_at ? user.email : null;
  } catch {
    return null;
  }
}
