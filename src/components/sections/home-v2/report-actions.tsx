"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useDiagnosticScanContext } from "@/components/diagnostics/diagnostic-scan-context";

export function ReportActions({ host }: { host: string }) {
  const t = useTranslations("freemium.dashboard");
  const context = useDiagnosticScanContext();
  return (
    <div className="report-actions">
      <Link href="/contact" data-conversion="review" data-detail="scan" onClick={() => context?.runScan(host)}>
        {t("upgrade")} <span aria-hidden>→</span>
      </Link>
      <button type="button" onClick={() => window.print()}>{t("print")}</button>
    </div>
  );
}
