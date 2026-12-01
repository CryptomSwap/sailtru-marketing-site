import fs from "node:fs";
import path from "node:path";

const enPath = path.resolve("src/messages/en.json");
const hePath = path.resolve("src/messages/he.json");

const en = JSON.parse(fs.readFileSync(enPath, "utf8"));
const he = JSON.parse(fs.readFileSync(hePath, "utf8"));

function flatten(obj, prefix = "") {
  const keys = new Set();
  for (const [k, v] of Object.entries(obj)) {
    const next = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      for (const child of flatten(v, next)) keys.add(child);
    } else {
      keys.add(next);
    }
  }
  return keys;
}

const enKeys = flatten(en);
const heKeys = flatten(he);

const missingInHe = [...enKeys].filter((k) => !heKeys.has(k)).sort();
const missingInEn = [...heKeys].filter((k) => !enKeys.has(k)).sort();

if (missingInHe.length || missingInEn.length) {
  if (missingInHe.length) {
    console.error(`Missing in he.json (${missingInHe.length}):`, missingInHe);
  }
  if (missingInEn.length) {
    console.error(`Missing in en.json (${missingInEn.length}):`, missingInEn);
  }
  process.exit(1);
}

console.log(`i18n parity OK (${enKeys.size} keys in en.json and he.json)`);
