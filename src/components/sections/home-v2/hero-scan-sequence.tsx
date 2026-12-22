"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { useCallback } from "react";
import { HeroUrlScan } from "@/components/sections/hero-url-scan";
import { RotatingBrandSlot } from "@/components/ui/rotating-brand-slot";
import "@/components/ui/rotating-brand-slot.css";
import { useRouter } from "@/i18n/navigation";
import { parseScanHost } from "@/lib/report-request-shared";
import "@/components/sections/home-v2/how-sailtru-works.css";

/**
 * The homepage website box. Nothing is checked here: submitting opens the report request
 * form, and the SailTru team prepares the report by hand.
 */
export function HeroScanSequence({ className = "", simpleEntry = false }: { className?: string; simpleEntry?: boolean }) {
  const t = useTranslations("homeV2.howItWorks");
  const router = useRouter();

  const requestReport = useCallback(
    (url: string) => {
      if (!url.trim()) return;
      const host = parseScanHost(url);
      router.push(host ? { pathname: "/login", query: { host } } : "/login");
    },
    [router]
  );

  if (simpleEntry) {
    return (
      <div className="field-scan field-scan--ref company-scan">
        <HeroUrlScan onRunScan={requestReport} />
        <RotatingBrandSlot className="company-credibility rotating-brand--centered" />
      </div>
    );
  }

  return (
    <div className={`hsw__diagram hsw__sequence ${className}`.trim()} aria-label={t("diagramAria")}>
      <div className="hsw__play">
        <div className="hsw__play-visual">
          <motion.div
            className="hsw__scan-stage hsw__scan-stage--idle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="hsw__scan-idle">
              <div className="field-scan field-scan--ref hsw__scan-idle-field">
                <HeroUrlScan onRunScan={requestReport} />
              </div>
              <RotatingBrandSlot className="hsw__scan-credibility rotating-brand--centered" />
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
