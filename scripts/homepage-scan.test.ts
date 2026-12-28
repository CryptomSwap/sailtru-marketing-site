import { test } from "node:test";
import assert from "node:assert/strict";
import { scanHostname } from "../src/lib/homepage-scan.ts";
import { readHomepageSignals } from "../src/lib/homepage-html.ts";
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
