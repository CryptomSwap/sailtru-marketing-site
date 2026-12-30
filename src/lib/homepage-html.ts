import { Parser } from "htmlparser2";
import type { HomepageSignals, HomepageResult } from "./homepage-scan";

/** Report a declared type, never infer a business category or validate the whole schema. */
function declaredType(text: string): string {
  try {
    const parsed = JSON.parse(text);
    const graph = Array.isArray(parsed?.["@graph"]) ? parsed["@graph"] : [];
    const nodes = Array.isArray(parsed) ? parsed : [parsed, ...graph];
    for (const node of nodes) {
      const type = node?.["@type"];
      const first = Array.isArray(type) ? type[0] : type;
      if (typeof first === "string" && first.trim()) return first.trim();
    }
  } catch {
    // Another JSON-LD block may still declare a type.
  }
  return "";
}

/** Inspect only the HTML sent by the site. Do not execute scripts or render markup. */
export function readHomepage(html: string, noindex = false): Omit<HomepageResult, "host"> {
  let canonical = "", language = "", images = 0, missingAlt = 0;
  const signals: HomepageSignals = { title: "", description: "", heading: "", schema: "" };
  let inTitle = false, inHeading = false, inSchema = false;
  let hidden = 0;
  let json = "";
  const excluded = new Set(["template", "svg", "style", "noscript"]);
  const clean = (text: string) => text.replace(/\s+/g, " ").trim();
  const parser = new Parser({
    onopentag(name, attributes) {
      if (excluded.has(name) || name === "script") {
        if (!hidden && name === "script" && !signals.schema) {
          inSchema = attributes.type?.toLowerCase().split(";")[0].trim() === "application/ld+json";
        }
        hidden++;
        return;
      }
      if (hidden) return;
      if (name === "html") language = clean(attributes.lang || "").slice(0, 30);
      if (name === "link" && attributes.rel?.toLowerCase().split(/\s+/).includes("canonical") && !canonical) {
        canonical = clean(attributes.href || "").split(/[?#]/)[0].slice(0, 120);
      }
      if (name === "meta" && attributes.name?.toLowerCase() === "robots") {
        noindex ||= /(?:^|[\s,])(noindex|none)(?:$|[\s,])/i.test(attributes.content || "");
      }
      if (name === "img") {
        images++;
        if (attributes.alt === undefined) missingAlt++;
      }
      if (inHeading && name === "br") signals.heading += " ";
      if (name === "title") inTitle = !signals.title;
      if (name === "h1") inHeading = !signals.heading;
      if (name === "meta" && attributes.name?.toLowerCase() === "description" && !signals.description) {
        signals.description = clean(attributes.content || "");
      }
    },
    ontext(text) {
      if (inSchema) json += text;
      if (hidden) return;
      if (inTitle) signals.title += text;
      if (inHeading) signals.heading += text;
    },
    onclosetag(name) {
      if (excluded.has(name) || name === "script") hidden--;
      if (hidden) return;
      if (name === "title") {
        inTitle = false;
        signals.title = clean(signals.title);
      }
      if (name === "h1") {
        inHeading = false;
        signals.heading = clean(signals.heading);
      }
      if (name === "script" && inSchema) {
        signals.schema = declaredType(json);
        inSchema = false;
        json = "";
      }
    }
  });
  parser.end(html);
  for (const key of Object.keys(signals) as (keyof HomepageSignals)[]) {
    if (signals[key].length > 120) signals[key] = signals[key].slice(0, 117) + "…";
  }
  return { signals, canonical, language, noindex, images, missingAlt };
}

export function readHomepageSignals(html: string): HomepageSignals {
  return readHomepage(html).signals;
}
