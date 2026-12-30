import { test } from "node:test";
import assert from "node:assert/strict";
import { scanHostname, summarizeScan, homepageChecks } from "../src/lib/homepage-scan.ts";
import { sealReport, openReport, REPORT_LIFETIME } from "../src/lib/scan-snapshot.ts";
import { readHomepage, readHomepageSignals } from "../src/lib/homepage-html.ts";
import { publicAddress } from "../src/lib/fetch-homepage.ts";

test("the scan keeps the domain only", () => {
  assert.equal(scanHostname(" SailTru.com "), "sailtru.com");
  assert.equal(scanHostname("http://www.SailTru.com/en?q=test#sample"), "www.sailtru.com");
  assert.equal(scanHostname("https://דוגמה.co.il"), new URL("https://דוגמה.co.il").hostname);
});

test("rejects unsupported targets, ports and credentials before a request", () => {
  for (const value of [
    "", "local", "not a domain", "localhost", "app.localhost", "https://127.0.0.1",
    "http://[::1]", "ftp://example.com", "user@example.com", "https://example.com:1234"
  ]) assert.equal(scanHostname(value), null, value);
});

test("only public addresses may be used for a homepage or redirect", () => {
  for (const value of [
    "127.0.0.1", "0.0.0.0", "172.16.1.10", "10.0.0.1", "192.168.1.2", "100.64.1.1",
    "169.254.0.1", "168.63.129.16", "192.0.2.1", "::1", "::ffff:127.0.0.1", "fc00::1", "fe80::1"
  ]) assert.equal(publicAddress(value), false, value);
  assert.equal(publicAddress("1.1.1.1"), true);
  assert.equal(publicAddress("2606:4700:4700::1111"), true);
});

test("extracts real text and the first declared JSON-LD type", () => {
  const html = `<title>Ship &amp; Sail</title>
    <meta content="A crew for your boat." name="Description">
    <script type="application/ld+json">not JSON</script>
    <script type="application/ld+json">{"@graph":[{"@type":"Organization"}]}</script>
    <h1>Be the one<br><em>AI recommends.</em></h1><h1>Second</h1>`;
  assert.deepEqual(readHomepageSignals(html), {
    title: "Ship & Sail", description: "A crew for your boat.",
    heading: "Be the one AI recommends.", schema: "Organization"
  });
});

test("skips templates, script content, SVG titles, and empty tags", () => {
  const html = `<template><script>1</script><h1>Ignore me</h1></template>
    <svg><title>Icon</title></svg><script>const x = "<h1>Decoy</h1>";</script>
    <h1>   </h1><meta name="description" content=""><script type="application/ld+json">{}</script>`;
  assert.deepEqual(readHomepageSignals(html), { title: "", description: "", heading: "", schema: "" });
});

test("the preview exposes only one prioritized issue, never the rest of the evidence", () => {
  const scan = readHomepage(`<html lang="en"><title>Example</title>
    <meta name="robots" content="follow, NOINDEX"><link rel="canonical" href="https://example.com/?a=1">
    <img src="a"><img src="b" alt=""><img alt="text"><template><img></template></html>`);
  const page = { ...scan, host: "example.com" };
  assert.equal(page.canonical, "https://example.com/");
  assert.equal(page.images, 3);
  assert.equal(page.missingAlt, 1);
  assert.deepEqual(summarizeScan(page), {
    host: page.host, total: 8, issues: 5, first: { key: "index", issue: true, evidence: "noindex" }
  });
  assert.equal(homepageChecks(page).length, 8);
  assert.equal(readHomepage("<html></html>", true).noindex, true);
});

test("an intact homepage has a useful preview and no fabricated fixes", () => {
  const page = { host: "example.com", ...readHomepage(`<html lang="he">
    <title>Example</title><meta name="description" content="Example description"><h1>Welcome</h1>
    <link rel="canonical" href="/"><script type="application/ld+json">{"@type":"WebSite"}</script></html>`) };
  assert.equal(summarizeScan(page).issues, 0);
  assert.equal(summarizeScan(page).first.evidence, "Example");
});

test("the encrypted snapshot restores this scan only and rejects invalid or unrelated tokens", async () => {
  const key = crypto.getRandomValues(new Uint8Array(32));
  const scan = { ...readHomepage("<title>Report test</title>"), host: "example.com", id: crypto.randomUUID() };
  const token = await sealReport(scan, key);
  assert.deepEqual(await openReport(token, key), scan);
  assert.equal(await openReport(token, new Uint8Array(32)), null);
  assert.equal(await openReport("not-a-report", key), null);
  const long = "\u0001".repeat(120);
  const large = await sealReport({ ...scan, signals: { title: long, description: long, schema: long, heading: long }, canonical: long }, key);
  assert.ok(large.length <= 3800);
});

test("a report expires one hour after the scan", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: Date.now() });
  const key = crypto.getRandomValues(new Uint8Array(32));
  const scan = { ...readHomepage("<title>Example</title>"), host: "example.com", id: crypto.randomUUID() };
  const token = await sealReport(scan, key);
  t.mock.timers.tick(REPORT_LIFETIME * 1000);
  assert.equal(await openReport(token, key), null);
});
