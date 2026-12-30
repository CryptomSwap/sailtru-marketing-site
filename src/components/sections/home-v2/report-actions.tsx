"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useDiagnosticScanContext } from "@/components/diagnostics/diagnostic-scan-context";

export function ReviewLink({ host }: { host: string }) {
  const t = useTranslations("freemium.dashboard");
  const context = useDiagnosticScanContext();
  return (
    <Link href="/contact" data-conversion="review" data-detail="scan" onClick={() => context?.runScan(host)}>
      {t("upgrade")} <span aria-hidden>→</span>
    </Link>
  );
}

export function PrintReport() {
  const t = useTranslations("freemium.dashboard");
  return (
    <button type="button" onClick={() => window.print()}>
      <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>
      </svg>
      {t("print")}
    </button>
  );
}

type Check = {
  key: string;
  name: string;
  issue: boolean;
  finding: string;
  detail: string;
  advice: string;
};

export function ReportChecks({ checks }: { checks: Check[] }) {
  const t = useTranslations("freemium.dashboard");
  const [filter, setFilter] = useState<"all" | "review" | "passed">("all");
  const [open, setOpen] = useState<string[]>(() => [checks.find(check => check.issue)?.key ?? "title"]);
  const issues = checks.filter(check => check.issue).length;
  const counts = { all: checks.length, review: issues, passed: checks.length - issues };
  const visible = (check: Check) => filter === "all" || check.issue === (filter === "review");
  const expandable = checks.filter(check => visible(check) && check.advice);
  const expanded = expandable.every(check => open.includes(check.key));

  return (
    <section className="report-panel report-group">
      <div className="report-list-heading">
        <h2>{t("checks")}</h2>
        {expandable.length > 0 && (
          <button type="button" onClick={() => {
            const hidden = open.filter(key => !expandable.some(check => check.key === key));
            setOpen(expanded ? hidden : [...hidden, ...expandable.map(check => check.key)]);
          }}>
            {t(expanded ? "collapse" : "expand")}
          </button>
        )}
      </div>
      <div className="report-filters" role="group" aria-label={t("filter")}>
        {(["all", "review", "passed"] as const).map(value => (
          <button type="button" key={value} disabled={!counts[value]} aria-pressed={filter === value}
            onClick={() => setFilter(value)}>
            {t(value)} <span>{counts[value]}</span>
          </button>
        ))}
      </div>
      {checks.map(check => {
        const { key, issue, name, finding, detail, advice } = check;
        const isOpen = open.includes(key);
        const label = (
          <>
            <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="11" stroke="none" fill="currentColor" opacity=".12"/>
              <path d={issue ? "M12 7v6m0 3v.1" : "m7.6 12.4 2.7 2.7 6.1-6.2"}/>
            </svg>
            <span>
              <span className="sr-only">{t(issue ? "review" : "passed")} </span>
              {name}
              <span className="report-finding"><bdi>{finding}</bdi></span>
            </span>
          </>
        );
        return (
          <article key={key} data-issue={issue} data-filtered={!visible(check)}>
            <h3>
              {advice ? (
                <button className="report-row" type="button" aria-expanded={isOpen} aria-controls={`advice-${key}`}
                  onClick={() => setOpen(current => current.includes(key) ? current.filter(k => k !== key) : [...current, key])}>
                  {label}
                  <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m6 9 6 6 6-6"/>
                  </svg>
                </button>
              ) : <span className="report-row">{label}</span>}
            </h3>
            {advice && (
              <div className="report-advice" id={`advice-${key}`} data-open={isOpen}>
                {detail && <p><bdi>{detail}</bdi></p>}
                <strong>{t(issue ? "fix" : "verify")}</strong>
                <p>{advice}</p>
              </div>
            )}
          </article>
        );
      })}
    </section>
  );
}
