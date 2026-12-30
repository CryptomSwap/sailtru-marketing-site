import { useTranslations } from "next-intl";

// Static illustration for the report. The gauge alone represents scan data.
function Coastline() {
  return (
    <svg className="report-coast" aria-hidden viewBox="0 0 450 188" fill="none">
      <defs>
        <linearGradient id="beacon" x1="1" x2="0" y1="0" y2="0">
          <stop stopColor="#fff6c2" stopOpacity=".52" />
          <stop offset="1" stopColor="#fff6c2" stopOpacity="0" />
        </linearGradient>
      </defs>
      <circle cx="346" cy="105" r="90" fill="#93c7ff" opacity=".12"/>
      <circle cx="346" cy="105" r="113" stroke="#a9ceff" opacity=".25"/>
      <path fill="url(#beacon)" d="M348 49 47 2v97l301-46z"/>
      <path fill="#88baff" opacity=".34" d="m38 147 57-11 36 4 47-14 26 3 29-9 61 18 116-38 40 9v45z"/>
      <g stroke="#ccedff" strokeWidth="1.8" strokeLinecap="round">
        <path d="M224 61q7-2 11 4 2-7 10-7m-52-15q5 0 8 4 2-5 7-6m41 43q6-1 9 4 3-6 9-6"/>
      </g>
      <path fill="#142c97" d="m249 151 26-15 22-4 13-10 32-7 32 8 23-8 22 11 31-5v45z"/>
      <g stroke="#122c88" strokeWidth="2" strokeLinejoin="round">
        <path d="m336 62-9 65h38l-10-65z" fill="#f7faff"/>
        <path d="m349 63 8 63h8l-10-63" fill="#afcafe" stroke="none"/>
        <path d="m333 84 25-8 2 14-29 10z" fill="#467df6"/>
        <path d="M342 127v-11a4 4 0 0 1 8 0v11M332 58h28v6h-28z" fill="#122c88"/>
        <path d="M338 43h16v15h-16z" fill="#fff3a5"/>
        <path d="M346 30v6m-12 7 12-8 12 8z" fill="#b6dcff"/>
        <path d="M332 58v-6h28v6m-15-7v-6"/>
        <path d="M300 135v-18l12-10 12 10v18" fill="#ddeaff"/>
        <path d="m296 118 16-14 16 14m-19 15v-10h6v10" fill="#153591"/>
      </g>
      <path fill="#10277c" d="m266 149 33-16 26-2 21-7 22 3 20 9 31-14 31 6v45z"/>
      <path fill="#6fb0ff" opacity=".4" d="M7 154q102-22 199-9t244 2v41H95z"/>
      <g strokeLinejoin="round" stroke="#112e91" strokeWidth="2">
        <path d="M155 68v83m0-81 18 4-18 5" fill="#a9ffeb"/>
        <path d="M151 77q-17 39-51 62l51-5z" fill="#e8f3ff"/>
        <path d="M159 86q32 23 39 52l-39-5z" fill="#fff"/>
        <path d="M194 144H91l14 14h71z" fill="#112e91"/>
        <path d="M186 148h-84" stroke="#81ffe4"/>
      </g>
      <path d="M35 167q96-19 172-6t145 0 98-1v28H35z" fill="#183fbe" opacity=".8"/>
      <path d="M66 155h25m18 11h39m8-5h20m11-7h49m-28 18h24m99-18h46m-99 22h34m80-11h38m-308 11h9" stroke="#a3dcff" strokeWidth="2" strokeLinecap="round" opacity=".72"/>
    </svg>
  );
}

type OverviewProps = { total: number; passed: number; title: string; message: string };

export function ReportOverview({ total, passed, title, message }: OverviewProps) {
  const t = useTranslations("freemium.dashboard");
  const arc = 100 / total;
  return (
    <section className="report-overview">
      <Coastline />
      <div className="report-gauge" aria-hidden>
        <svg viewBox="0 0 100 100" fill="none">
          {Array.from({ length: total }, (_, i) => (
            <circle key={i} cx="50" cy="50" r="45" pathLength="100" strokeWidth="7"
              stroke={i < passed ? "#92f6de" : "#ffce85"} strokeDasharray={`${arc - 1} 100`}
              transform={`rotate(${-90 + 1.8 + i * 360 / total} 50 50)`} />
          ))}
        </svg>
        <span dir="ltr">{passed}<small>/{total}</small></span>
      </div>
      <div className="report-verdict">
        <p>{t("passedCount", { passed, total })}</p>
        <h2>{title}</h2>
        <p>{message}</p>
      </div>
    </section>
  );
}
