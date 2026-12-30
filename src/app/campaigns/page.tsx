import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { verifiedEmail } from "@/lib/freemium-session";
import { campaignResults } from "@/lib/campaign-server";
import { Campaigns } from "./workspace";

export const metadata = { title: "Campaigns · SailTru", robots: { index: false, follow: false } };

export default async function CampaignPage() {
  const host = (await headers()).get("host") ?? "";
  const local = process.env.NODE_ENV === "development" && /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host);
  const owner = process.env.CAMPAIGN_ADMIN_EMAIL?.trim().toLowerCase();
  // Local dev can use the link builder without an account. Protect all live metrics.
  const authorized = owner && (await verifiedEmail())?.toLowerCase() === owner;
  if (!authorized && !local) notFound();
  const results = authorized ? await campaignResults() : owner ? "login" : "unconfigured";
  return <Campaigns results={results} />;
}
