import { lookup } from "node:dns";
import { get } from "node:https";
import type { IncomingMessage } from "node:http";
import ipaddr from "ipaddr.js";
import { scanHostname } from "./homepage-scan.ts";
import { readHomepage } from "./homepage-html.ts";

export function publicAddress(address: string) {
  const ip = ipaddr.parse(address);
  if (ip.range() !== "unicast" || address === "168.63.129.16") return false;
  return ip.kind() === "ipv4" || ip.match(ipaddr.parse("2000::"), 3);
}

function requestPage(url: URL, signal: AbortSignal) {
  return new Promise<IncomingMessage>((resolve, reject) => {
    get(url, {
      signal,
      agent: false,
      // Pin the socket to a vetted DNS answer. Keep the domain for Host and TLS.
      lookup(host, options, callback) {
        lookup(host, { all: true, order: "ipv4first" }, (error, addresses) => {
          if (error) return callback(error, "", 0);
          const target = addresses.find(({ address }) => publicAddress(address));
          if (!target) return callback(new Error("No public address"), "", 0);
          if (options.all) callback(null, [target]);
          else callback(null, target.address, target.family);
        });
      },
      headers: {
        Accept: "text/html, application/xhtml+xml",
        "Accept-Encoding": "identity",
        "User-Agent": "Sailtru-HomepageCheck/1.0 (+https://sailtru.com)"
      }
    }, resolve).on("error", reject);
  });
}

export async function fetchHomepage(host: string, signal: AbortSignal) {
  let url = new URL("https://" + host);
  for (let hops = 0; hops <= 4; hops++) {
    if (url.protocol !== "https:" || !scanHostname(url.href)) throw new Error("Unsupported redirect");
    const response = await requestPage(url, signal);
    const status = response.statusCode;
    const { location, "content-type": type } = response.headers;
    try {
      if (location && status && [301, 302, 303, 307, 308].includes(status)) {
        url = new URL(location, url);
        continue;
      }
      if (status !== 200 || !/^(text\/html|application\/xhtml\+xml)\b/i.test(type || "") ||
          (response.headers["content-encoding"] || "identity") !== "identity") {
        throw new Error("No readable HTML");
      }
      const chunks: Buffer[] = [];
      let bytes = 0;
      for await (const chunk of response) {
        bytes += chunk.length;
        if (bytes > 2_000_000) throw new Error("Page too large");
        chunks.push(chunk);
      }
      if (!bytes || !response.complete) throw new Error("Incomplete page");
      const noindex = /(?:^|,\s*)(noindex|none)(?:$|\s*,)/i.test(String(response.headers["x-robots-tag"] || ""));
      return { host: url.hostname, ...readHomepage(Buffer.concat(chunks).toString("utf8"), noindex) };
    } finally {
      response.destroy();
    }
  }
  throw new Error("Too many redirects");
}
