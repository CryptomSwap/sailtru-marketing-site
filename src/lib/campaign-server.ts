import { cookies } from "next/headers";
import { after } from "next/server";
import { ATTRIBUTION, CONSENT, readAttribution, type CampaignRow } from "./campaign";

// This random credential only authorizes the two campaign RPCs. No service role.
function connection() {
  const url = process.env.SUPABASE_URL;
  const apikey = process.env.SUPABASE_PUBLISHABLE_KEY;
  const key = process.env.CAMPAIGN_RPC_KEY;
  if (!url || !apikey?.startsWith("sb_publishable_") || !key || !/^[a-f0-9]{64}$/.test(key)) return;
  if (process.env.NODE_ENV === "production" && !url.startsWith("https://")) return;
  return { url, apikey, key };
}

async function rpc(config: NonNullable<ReturnType<typeof connection>>, name: string, body: object) {
  const response = await fetch(config.url + "/rest/v1/rpc/" + name, {
    method: "POST", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(4000),
    headers: { apikey: config.apikey, "x-campaign-key": config.key, "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  if (!response.ok) throw new Error("Campaign RPC failed");
  return response;
}

export async function recordCampaign(kind: "visit" | "scan" | "signup", id?: string) {
  const config = connection();
  if (!config) return;
  const jar = await cookies();
  if (jar.get(CONSENT)?.value !== "yes") return;
  const record = readAttribution(jar.get(ATTRIBUTION)?.value);
  if (!record) return;
  after(async () => {
    try {
      await rpc(config, "sailtru_record", {
        kind, browser: record.browser, first_touch: record.first, last_touch: record.last,
        scan_id: kind === "scan" ? id : null, account: kind === "signup" ? id : null
      });
    } catch { console.warn("Campaign recording unavailable"); }
  });
}

export async function campaignResults() {
  const config = connection();
  if (!config) return "unconfigured";
  try {
    const response = await rpc(config, "sailtru_campaigns", {});
    return await response.json() as { first: CampaignRow[]; last: CampaignRow[] };
  } catch { return "unavailable"; }
}
