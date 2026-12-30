"use client";

import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { campaignUrl, fields, label, type Tags, type CampaignRow } from "@/lib/campaign";
import "./workspace.css";

const presets = [
  ["Instagram ad", "instagram", "paid_social", "free_scan", "video_01"],
  ["Facebook ad", "facebook", "paid_social", "free_scan", "carousel_01"],
  ["Instagram bio", "instagram", "social", "profile", "bio"],
  ["LinkedIn post", "linkedin", "social", "free_scan", "post_01"],
  ["WhatsApp", "whatsapp", "messaging", "outreach", "introduction"],
  ["Cold email", "cold_email", "email", "outreach", "variant_a"],
  ["Email signature", "gmail", "email", "signature", "founder"],
  ["Business card", "business_card", "qr", "networking", "front"]
];
const titles = ["Source", "Medium", "Campaign", "Creative", "Keyword"];
const home = "https://sailtru.com/en";
const storageKey = "sailtru.links.v1";
type Results = "offline" | "login" | "unconfigured" | "unavailable" | { first: CampaignRow[]; last: CampaignRow[] };

function preset(index: number): Tags {
  const [, source, medium, campaign, content] = presets[index];
  return { source, medium, campaign, content, term: "" };
}
function unpack(link: string) {
  const destination = new URL(link);
  const values = preset(0);
  for (const key of fields) {
    values[key] = destination.searchParams.get("utm_" + key) || "";
    destination.searchParams.delete("utm_" + key);
  }
  return { destination: destination.href, values };
}
function loadLinks() {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) || "[]");
    if (Array.isArray(saved)) return saved.filter((item): item is string => {
      if (typeof item !== "string" || !item.startsWith("https://sailtru.com/")) return false;
      const { destination, values } = unpack(item);
      return campaignUrl(destination, values) === item;
    });
  } catch { /* browser storage may be unavailable */ }
  return [];
}

export function Campaigns({ results }: { results: Results }) {
  const [destination, setDestination] = useState(home);
  const [tags, setTags] = useState(preset(0));
  const [index, setIndex] = useState("0");
  const [links, setLinks] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const [mode, setMode] = useState<"first" | "last">("last");
  const qr = useRef<SVGSVGElement>(null);
  const output = useRef<HTMLTextAreaElement>(null);
  const url = campaignUrl(destination, tags);
  useEffect(() => {
    const sync = () => setLinks(loadLinks());
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  function save(next: string[]) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setLinks(next);
      setNotice(next.includes(url) ? "Link saved in this browser." : "Saved links updated.");
    } catch { setNotice("Browser storage is unavailable. Copy the link instead."); }
  }
  async function copy(link: string) {
    try {
      await navigator.clipboard.writeText(link);
      setNotice("Link copied.");
    } catch {
      if (link === url) output.current?.select();
      setNotice("Clipboard unavailable. Select the link and copy it manually.");
    }
  }
  function download() {
    if (!qr.current) return;
    const svg = new XMLSerializer().serializeToString(qr.current);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    a.download = label(tags.source) + "-" + label(tags.campaign) + ".svg";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  return (
    <main dir="ltr" lang="en" className="campaigns">
      <header><strong>SailTru</strong><span>Marketing / Private</span></header>
      <h1>Campaign links</h1>
      <div className="cmp-grid">
        <section onChange={() => setNotice("")}>
          <label>Placement
            <select value={index} onChange={e => {
              setIndex(e.target.value);
              if (e.target.value) setTags(preset(Number(e.target.value)));
            }}>
              {presets.map(([name], i) => <option key={name} value={i}>{name}</option>)}
              <option value="">Custom</option>
            </select>
          </label>
          <label>Landing page
            <input value={destination} type="url" maxLength={900} onChange={e => setDestination(e.target.value)} />
          </label>
          <div className="cmp-fields">{fields.map((key, i) => (
            <label key={key}>{titles[i]}{i > 2 && <small> Optional</small>}
              <input value={tags[key]} placeholder={"utm_" + key} maxLength={64} onChange={e => {
                setTags({ ...tags, [key]: e.target.value }); setIndex("");
              }} />
            </label>
          ))}</div>
          <p>Use lowercase English labels. Spaces become underscores. Keep personal details out of links.</p>
        </section>
        <section className="cmp-output">
          <h2>Share link</h2>
          <div className="cmp-qr">
            {url ? <QRCodeSVG ref={qr} value={url} size={184} marginSize={4} level="M" title="Campaign QR code" />
              : <p>Use a sailtru.com/en or /he URL and complete the first three tags. Use letters, numbers, dots, underscores or hyphens.</p>}
          </div>
          <button className="cmp-text" onClick={download} disabled={!url}>Download QR code ↓</button>
          <textarea aria-label="Tracked link" ref={output} readOnly value={url} rows={4} onFocus={e => e.target.select()} />
          <div className="cmp-actions">
            <button className="cmp-primary" disabled={!url} onClick={() => copy(url)}>Copy link</button>
            <button disabled={!url || links.includes(url)} onClick={() => save([url, ...loadLinks()])}>
              {links.includes(url) ? "Saved" : "Save link"}
            </button>
          </div>
        </section>
      </div>
      <p role="status">{notice}</p>
      <section>
        <h2>Saved links</h2>
        <p>Saved only in this browser on this device.</p>
        {links.map(link => <div key={link} className="cmp-link">
          <code>{link}</code>
          <button onClick={() => {
            const pair = unpack(link);
            setDestination(pair.destination); setTags(pair.values); setIndex(""); setNotice("");
            window.scrollTo(0, 0);
          }}>Reuse</button>
          <button onClick={() => copy(link)}>Copy</button>
          <button onClick={() => save(loadLinks().filter(l => l !== link))}>Remove</button>
        </div>)}
      </section>
      {results !== "offline" && <section>
        <div className="cmp-head">
          <h2>Last 30 days</h2>
          <select aria-label="Attribution" value={mode} onChange={e => setMode(e.target.value === "first" ? "first" : "last")}>
            <option value="first">First touch</option><option value="last">Last non-direct touch</option>
          </select>
        </div>
        {typeof results === "string" ? <p>{{
          login: "Sign in with the configured admin email to view campaign results.",
          unconfigured: "Reporting is not connected. Set up Supabase and the admin email using docs/campaigns.md. Link creation works now.",
          unavailable: "Could not load results. Check the Supabase migration and campaign key."
        }[results]}</p> : !results[mode].length ? <p>No measured activity yet.</p> : <>
          <div className="cmp-table"><table>
            <thead><tr>{["Source / medium", "Campaign", "Creative", "Keyword", "Visitors", "Scans", "Signups", "Signup rate"].map(h => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>{results[mode].map(row => <tr key={JSON.stringify(row)}>
              <td>{row.source} / {row.medium}</td><td>{row.campaign || "—"}</td><td>{row.content || "—"}</td><td>{row.term || "—"}</td>
              <td>{row.visitors}</td><td>{row.scans}</td><td>{row.signups}</td><td>{(100 * row.converted / row.visitors).toFixed(1)}%</td>
            </tr>)}</tbody>
          </table></div>
          <p>Visitors are consenting browsers per row. Signup rate is the share with a new verified account. One browser can appear in several rows.</p>
        </>}
      </section>}
    </main>
  );
}
