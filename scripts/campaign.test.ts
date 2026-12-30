import { test } from "node:test";
import assert from "node:assert/strict";
import { attribute, campaignUrl, label, readAttribution } from "../src/lib/campaign.ts";

const tags = { source: "Instagram", medium: "paid_social", campaign: "Free Scan", content: "a", term: "" };
const landing = new URL(campaignUrl("https://sailtru.com/he/contact?intent=project&utm_term=old#top", tags));

test("builds a shareable URL with normalized labels and preserves site parameters", () => {
  assert.equal(landing.href, "https://sailtru.com/he/contact?intent=project&utm_source=instagram&utm_medium=paid_social&utm_campaign=free_scan&utm_content=a#top");
  for (const destination of ["javascript:void(0)", "https://sailtru.com.evil/en", "https://user@sailtru.com/en", "https://sailtru.com/api"]) {
    assert.equal(campaignUrl(destination, tags), "");
  }
  assert.equal(campaignUrl(landing.href, { ...tags, source: "" }), "");
  assert.equal(label("a@example.com"), "");
  assert.equal(label("a".repeat(65)), "");
});

test("retains the first touch, updates the last on a second campaign, ignores direct and internal returns", () => {
  const first = attribute(landing, "", null, 100);
  assert.equal(first.first.landing, "/he/contact");
  assert.equal(first.last.source, "instagram");
  const next = attribute(new URL(landing.href.replace("instagram", "facebook")), "", first, 200);
  assert.deepEqual(next.first, first.first);
  assert.equal(next.last.source, "facebook");
  assert.equal(next.browser, first.browser);
  for (const referrer of ["", "https://sailtru.com/en", "https://www.sailtru.com/he"]) {
    assert.deepEqual(attribute(new URL("https://sailtru.com/en"), referrer, next, 300), next);
  }
  assert.deepEqual(readAttribution(JSON.stringify(next), 400), next);
  assert.equal(readAttribution(JSON.stringify(next), 100 + 30 * 86400000), null);
});

test("keeps referrer paths, raw identifiers, malformed and stale data out of storage", () => {
  const home = new URL("https://sailtru.com/en?email=secret&fbclid=secret");
  const organic = attribute(home, "https://www.google.co.il/search?q=secret", null);
  assert.equal(organic.first.medium, "organic");
  home.searchParams.set("gclid", "secret");
  const paid = attribute(home, "", organic);
  assert.equal(paid.last.medium, "cpc");
  assert.ok(!JSON.stringify(paid).includes("secret"));
  for (const value of ["{", "[]", "null", JSON.stringify({ ...paid, browser: "user" }),
    JSON.stringify({ ...paid, first: { ...paid.first, landing: "/en?email=secret" } })]) {
    assert.equal(readAttribution(value), null);
  }
});
