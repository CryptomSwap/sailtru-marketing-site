import "./ocean-depths.css";

// Cubic sections across each fin. Interpolate the control points so the
// cross contours follow the same curved surface all the way to the tips.
const wings = [
  [
    [148, 234, 194, 137, 334, 169, 455, 39],
    [212, 203, 253, 137, 360, 171, 455, 39],
    [347, 206, 366, 163, 408, 192, 455, 39],
    [425, 217, 402, 166, 445, 151, 455, 39],
  ],
  [
    [149, 269, 181, 381, 299, 302, 392, 461],
    [206, 234, 247, 348, 310, 284, 392, 461],
    [353, 221, 353, 299, 367, 312, 392, 461],
    [423, 219, 368, 291, 375, 341, 392, 461],
  ],
];

function cubic(a: number, b: number, c: number, d: number, t: number) {
  const u = 1 - t;
  return Math.round(a*u*u*u + 3*b*u*u*t + 3*c*u*t*t + d*t*t*t);
}

function mesh([a, b, c, d]: number[][]) {
  const curve = (points: number[]) => `M${points[0]} ${points[1]}C${points.slice(2).join(" ")}`;
  const ribs = Array.from({length: 39}, (_, i) =>
    curve(a.map((v, j) => cubic(v, b[j], c[j], d[j], i / 38))));
  const contours = Array.from({length: 30}, (_, i) => {
    const t = i / 30;
    return curve([a, b, c, d].flatMap(p =>
      [0, 1].map(j => cubic(p[j], p[j+2], p[j+4], p[j+6], t))));
  });
  return { ribs: ribs.join(""), contours: contours.join(""),
    outline: curve(a) + `C${d[4]} ${d[5]} ${d[2]} ${d[3]} ${d[0]} ${d[1]}` };
}

const fins = wings.map(mesh);
const back = Array.from({length: 21}, (_, i) =>
  `M151 ${232+i*2} C${180+i*2} ${177+i*6} 337 ${196+i*4} 425 218`).join("");
const motes = Array.from({length: 230}, (_, i) =>
  `M${(i*i*53+439*i)%1597} ${(i*997+i*i*11)%647}h.1`).join("");

// The bell and tentacles share a tilted axis. Reuse the linework for
// distant jellyfish rather than adding more layers of animated effects.
const bell = Array.from({length: 41}, (_, i) => {
  const x = Math.round(168 * Math.sin((i / 40 - .5) * Math.PI));
  return `M0 -160 C${Math.round(x*.73)} -166 ${Math.round(x*1.17)} -60 ${x} ${Math.round(7*Math.cos(i*.8))}`;
}).join("");
const threads = Array.from({length: 30}, (_, i) => {
  const x = (i - 15)*8, bend = Math.round(Math.sin(i * .7)*85);
  return `M${x} -8 C${x-bend} 95 ${x+bend+100} 115 ${x+60} 193 S${x+28+bend} 273 ${x+160+bend} ${305+(i*73)%142}`;
}).join("");
function Jellyfish() {
  return (
    <svg className="ocean-depths__ray" viewBox="0 0 800 530" fill="none">
      <defs>
        <linearGradient id="bell-light" x2=".15" y2="1">
          <stop stopColor="#cdffff" /><stop offset=".5" stopColor="#4adced" /><stop offset="1" stopColor="#507aff" />
        </linearGradient>
        <linearGradient id="threads" x2="0" y2="1">
          <stop stopColor="#97fffc" /><stop offset=".65" stopColor="#5a9aff" /><stop offset="1" stopColor="#316aff" stopOpacity="0" />
        </linearGradient>
        <g id="jelly">
          <ellipse rx="165" ry="28" fill="#092368" stroke="#559bfa" />
          <path d={threads} stroke="url(#threads)" strokeWidth="1.3" />
          <path d={threads} transform="scale(.5 .88)" stroke="url(#threads)" strokeWidth="3" opacity=".65" />
          <path d="M-168 6 C-195 -60 -123 -166 0 -160 C123 -166 195 -60 168 6 Q0 38 -168 6" fill="#124ab4" fillOpacity=".55" />
          <path d={bell} stroke="url(#bell-light)" strokeWidth="1.3" />
          {Array.from({length: 20}, (_, i) =>
            <ellipse key={i} cy={-158 + i*8.5} rx={Math.round(Math.sqrt(1 - ((i-18)/18.25)**2)*170)} ry={5+i} stroke="#95efff" opacity=".46" />)}
          <ellipse rx="168" ry="26" stroke="#99f6ff" strokeWidth="2" />
        </g>
      </defs>
      <use href="#jelly" transform="translate(645 101) rotate(-36) scale(.25)" opacity=".45" />
      <use href="#jelly" transform="translate(98 342) rotate(-20) scale(.19)" opacity=".3" />
      <use href="#jelly" transform="translate(330 202) rotate(-29) scale(.88)" />
    </svg>
  );
}

export function OceanDepths({ jellyfish = false }: { jellyfish?: boolean }) {
  return (
    <div className="ocean-depths" aria-hidden="true">
      <div className="ocean-depths__light" />
      <svg className="ocean-depths__dust" viewBox="0 0 1600 650" preserveAspectRatio="xMidYMid slice">
        <path d={motes} stroke="#a1ecff" strokeLinecap="round" strokeWidth="2" opacity=".45" />
        <path d={motes} transform="translate(1600 580) rotate(180)" stroke="#b3eaff" strokeLinecap="round" opacity=".7" />
      </svg>
      {jellyfish ? <Jellyfish /> : <svg className="ocean-depths__ray" viewBox="0 0 800 530" fill="none" strokeLinejoin="round" strokeLinecap="round">
        <defs>
          <linearGradient id="ray-light" x2=".25" y2="1">
            <stop stopColor="#e0ffff" />
            <stop offset=".32" stopColor="#5fedea" />
            <stop offset=".66" stopColor="#4d9cff" />
            <stop offset="1" stopColor="#4972ff" />
          </linearGradient>
          <linearGradient id="ray-skin" x2="1" y2=".4">
            <stop stopColor="#1589c7" />
            <stop offset=".48" stopColor="#0e3a8a" />
            <stop offset="1" stopColor="#030f30" />
          </linearGradient>
        </defs>
        <g transform="rotate(-9 353 245)">
          <path d="M375 213C525 207 529 305 783 214C540 310 512 211 375 226" fill="url(#ray-light)" />
          <path d="M389 218Q453 180 443 203L416 220Q455 220 430 235L394 231" fill="#277bcd" stroke="#6bb8ff" />
          {fins.map((fin, i) => (
            <g key={i} stroke="url(#ray-light)">
              <path d={fin.outline} fill="url(#ray-skin)" strokeWidth="1.8" />
              <path d={fin.ribs} opacity=".75" />
              <path d={fin.contours} opacity=".62" strokeWidth=".8" />
            </g>
          ))}
          <path d="M148 232C204 167 347 209 424 218C338 278 218 306 148 270Q140 254 148 232" fill="url(#ray-skin)" />
          <path d={back} stroke="url(#ray-light)" opacity=".8" />
          <path d="M169 221Q121 231 93 199Q98 239 159 248M150 263Q128 290 88 271Q105 311 186 282" fill="url(#ray-skin)" stroke="url(#ray-light)" strokeWidth="2" />
          <path d="M98 211Q125 244 157 230M96 280Q126 301 167 277M148 237Q136 253 150 270" stroke="#afffff" />
          <circle cx="162" cy="263" r="4" fill="#091c4c" stroke="#97ffff" strokeWidth="2" />
        </g>
      </svg>}
    </div>
  );
}
