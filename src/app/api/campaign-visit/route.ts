import { recordCampaign } from "@/lib/campaign-server";

const hits = new Map<string, number>();
let reset = 0;

export async function POST(request: Request) {
  const origin = process.env.SITE_URL;
  if (!origin || !process.env.CAMPAIGN_RPC_KEY) return new Response(null, { status: 204 });
  if (request.headers.get("origin") !== origin) return new Response(null, { status: 403 });
  if (Date.now() >= reset) {
    reset = Date.now() + 60000;
    hits.clear();
  }
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";
  const count = hits.get(ip) ?? 0;
  if (count >= 60 || hits.size >= 2000) return new Response(null, { status: 429 });
  hits.set(ip, count + 1);
  await recordCampaign("visit");
  return new Response(null, { status: 204 });
}
