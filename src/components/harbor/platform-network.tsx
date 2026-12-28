import { memo, type CSSProperties, type Ref } from "react";
import { useTranslations } from "next-intl";
import { parseAccentText, stripAccentMarkers } from "@/components/ui/accent-text";

const platforms = {
  chatgpt: ["ChatGPT", "brands/openai-white"],
  google: ["Google", "brands/google-color"],
  claude: ["Claude", "providers/claude-color"],
  gemini: ["Gemini", "providers/gemini-color"],
  grokbot: ["Grok Bot", "providers/grokbot"],
  grok: ["Grok", "providers/grok"],
  perplexity: ["Perplexity", "brands/perplexity-color"],
  analytics: ["Google Analytics", "brands/googleanalytics-color"],
  hubspot: ["HubSpot", "brands/hubspot-color"],
  n8n: ["n8n", "brands/n8n-color"],
  semrush: ["Semrush", "brands/semrush-color"],
};

// The two layers transpose on portrait screens. Keep the logos upright
// and give the primary connections a start and end at the exact logo centres.
type Mark = readonly [name: keyof typeof platforms, x: number, y: number, step: number];
const marks: Mark[] = [
  ["chatgpt", 19, 32, 0],
  ["claude", 9, 56, 1],
  ["gemini", 23, 75, 2],
  ["perplexity", 29, 14, 3],
  ["grokbot", 75, 23, 4],
  ["hubspot", 86, 39, 5],
  ["google", 91, 61, 6],
  ["n8n", 78, 70, 7],
  ["semrush", 88, 85, 8],
  ["analytics", 11, 84, 9],
];
const distantMarks: Mark[] = [
  ["google", 8, 19, 3.5],
  ["chatgpt", 84, 14, 2.5],
  ["claude", 71, 83, 5.5],
  ["semrush", 15, 68, 6.5],
  ["gemini", 93, 29, 7.5],
  ["analytics", 69, 16, 8.5],
  ["perplexity", 93, 75, 9.5],
  ["hubspot", 24, 56, 10],
  ["grok", 29, 87, 10.5],
  ["n8n", 14, 43, 11],
  ["gemini", 43, 18, 7],
  ["grok", 54, 89, 9],
  ["google", 62, 82, 11.5],
  ["claude", 56, 14, 12],
];

// Each new foreground mark branches off an earlier one. Close the loop
// across the bottom once both sides are established.
const links = [[0, 1], [1, 2], [0, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [2, 9], [2, 7], [1, 9], [4, 6]];

// Group the fine web into a small number of SVG paths. Each point joins
// after its nearest logo, and an edge waits until both endpoints exist.
function mesh(centres: Mark[], count: number) {
  const batches = Array.from({ length: 13 }, () => ({ lines: "", lights: "" }));
  const points = centres.map(([, x, y, step]) => ({ x, y, step }));
  let seed = count;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const distance = (x: number, y: number, to: { x: number; y: number }) =>
    Math.hypot((x - to.x) * 1.65, y - to.y);

  for (let i = 0; i < count; i++) {
    const x = Math.round(random() * 10000) / 100;
    const y = Math.round(random() * 10000) / 100;
    if (x > 30 && x < 70 && y > 29 && y < 71) continue;
    const arrival = Math.min(...centres.map(([, a, b, step]) => step + distance(x, y, { x: a, y: b }) / 6));
    const step = Math.min(12, Math.floor(arrival + random() * 3));
    points.push({ x, y, step });
    batches[step].lights += `M${x} ${y}h.01`;
  }

  points.forEach(({ x, y, step }, i) => {
    const nearest = points.map((point, index) => ({
      index, point, distance: distance(x, y, point)
    })).sort((a, b) => a.distance - b.distance);
    for (const { index, point } of nearest.slice(1, 8)) {
      if (index <= i) continue;
      const batch = batches[Math.ceil(Math.max(step, point.step))];
      batch.lines += `M${x} ${y}L${point.x} ${point.y}`;
    }
    // Longer threads bridge separate clusters in the last few steps.
    if (i % 2 === 0) {
      const target = nearest.find(({ distance, index }) => distance > 38 && index > i);
      if (target) {
        const { point } = target;
        const batch = batches[Math.ceil(Math.max(step, point.step, 9 + (i % 3)))];
        batch.lines += `M${x} ${y}L${point.x} ${point.y}`;
      }
    }
  });
  return { marks: centres, batches };
}

const foreground = mesh(marks, 158);
const distant = mesh(distantMarks, 115);

function NetworkLayer({ far = false }: { far?: boolean }) {
  const field = far ? distant : foreground;
  return (
    <div className={`platform-layer${far ? " platform-layer--far" : ""}`} aria-hidden={far}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" aria-hidden>
        <g className="platform-map">
          {field.batches.map(({ lines, lights }, step) => (lines || lights) && (
            <g key={step} className="platform-cluster" style={{ "--step": step } as CSSProperties}>
              <path d={lines} className="platform-lines" />
              <path d={lights} className="platform-lights" />
            </g>
          ))}
          {!far && links.map(([from, to], i) => {
            const [, x, y] = marks[from];
            const [, a, b] = marks[to];
            const route = `M${x} ${y}L${a} ${b}`;
            return (
              <g key={i} className="platform-link" style={{ "--step": i } as CSSProperties}>
                <path d={route} pathLength="1" className="platform-route" />
                <path d={route} pathLength="1" className="platform-pulse" />
              </g>
            );
          })}
        </g>
      </svg>
      {field.marks.map(([name, x, y, step]) => (
        <span key={`${name}-${step}`} className="platform-mark"
          style={{ "--x": x + "%", "--y": y + "%", "--step": step } as CSSProperties}>
          {/* eslint-disable-next-line @next/next/no-img-element -- local vector marks at responsive sizes */}
          <img src={`/images/${platforms[name][1]}.svg`} alt={far ? "" : platforms[name][0]}
            className={name === "grok" || name === "grokbot" ? "is-monochrome" : undefined} width="32" height="32" loading="lazy" />
        </span>
      ))}
    </div>
  );
}

export const PlatformNetwork = memo(function PlatformNetwork({ sceneRef }: { sceneRef: Ref<HTMLDivElement> }) {
  const t = useTranslations("harbor");
  const title = t("network");
  const words = parseAccentText(title).flatMap(({ text, accent }) =>
    text.trim().split(/\s+/).map(word => ({ word, accent }))
  );
  return (
    <div className="platform-track" id="platforms">
      <div className="platform-network" ref={sceneRef}>
        <NetworkLayer far />
        <NetworkLayer />
        <h2 aria-label={stripAccentMarkers(title)}>
          {words.map(({ word, accent }, i) => (
            <span key={i} className={accent ? "is-accent" : undefined}
              style={{ "--order": i / Math.max(1, words.length - 1) } as CSSProperties}>{word} </span>
          ))}
        </h2>
      </div>
    </div>
  );
});
