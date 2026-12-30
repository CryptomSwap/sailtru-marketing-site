import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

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
};

export default withNextIntl(nextConfig);
