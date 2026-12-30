import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// No script-src here: Google Tag Manager injects inline scripts, so a script
// policy needs its own rollout (report-only first) to avoid breaking analytics.
// HSTS is already sent by Vercel.
const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'",
  },
  // Same rule as frame-ancestors, for browsers that do not support it.
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  allowedDevOrigins: ["127.0.0.1"],
  // Keep the campaign cookie and email verification on the configured SITE_URL origin.
  async redirects() {
    return [{
      source: "/:path*",
      has: [{ type: "host", value: "www\\.sailtru\\.com" }],
      destination: "https://sailtru.com/:path*",
      permanent: false,
    }];
  },
  turbopack: {
    root: process.cwd(),
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default withNextIntl(nextConfig);
