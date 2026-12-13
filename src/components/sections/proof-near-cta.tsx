"use client";

import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { LABA_REVIEW } from "@/lib/business";

export function ProofNearCta() {
  const t = useTranslations("proofCta");

  return (
    <aside className="sp-proof-cta" aria-label={t("aria")}>
      <p className="sp-proof-cta__metric">{LABA_REVIEW.metric}</p>
      <blockquote>
        <p>“{t("quote")}”</p>
        <cite>{t("attribution")}</cite>
      </blockquote>
      <p className="sp-proof-cta__note">{t("note")}</p>
      <Link href="/reviews" className="sp-link">
        {t("more")}
      </Link>
    </aside>
  );
}
