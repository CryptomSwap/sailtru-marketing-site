import { handleReportRequest, RateLimiter } from "@/lib/report-request";

// Server-only: LEAD_WEBHOOK_URL is read from the environment per request and never sent to the browser.
export const dynamic = "force-dynamic";

const limiter = new RateLimiter(8, 10 * 60 * 1000);

export async function POST(request: Request) {
  return handleReportRequest(request, { env: process.env, limiter });
}
