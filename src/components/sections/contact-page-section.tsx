"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useDiagnosticScanContext } from "@/components/diagnostics/diagnostic-scan-context";
import { PageHero } from "@/components/sections/site-page/page-hero";
import { SiteNapFooter } from "@/components/layout/site-nap-footer";
import { CALENDLY_URL, EMAIL, PHONE_DISPLAY, PHONE_E164, WHATSAPP_URL } from "@/lib/business";
import { Link } from "@/i18n/navigation";
import "./site-page/site-page.css";
import "./contact-page.css";

type Intent = "review" | "project";

export function ContactPageSection({ initialIntent }: { initialIntent: Intent }) {
  const t = useTranslations("contactPage");
  const [intent, setIntent] = useState(initialIntent);
  const scan = useDiagnosticScanContext();
  const [site, setSite] = useState(initialIntent === "review" ? scan?.scanUrl ?? "" : "");
  const [notes, setNotes] = useState({ review: "", project: "" });
  const project = intent === "project";
  const subject = t(`${intent}.subject`);
  const message = [
    t(`${intent}.greeting`),
    site.trim(),
    notes[intent].trim()
  ].filter(Boolean).join("\n\n");
  const body = encodeURIComponent(message);

  return (
    <>
      <div className="enquiry">
        <PageHero
          variant="field"
          kicker={t("kicker")}
          title={t(`${intent}.title`)}
          body={t(`${intent}.intro`)}
          actions={
            <>
              <div className="enquiry__brief">
                <div className="enquiry__choice" role="group" aria-label={t("choose")}>
                  {(["review", "project"] as const).map((option) => (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={option === intent}
                      onClick={() => setIntent(option)}
                    >
                      {t(`${option}.label`)}
                    </button>
                  ))}
                </div>
                <label>
                  {t(project ? "optionalSite" : "site")}
                  <input
                    dir="ltr"
                    type="text"
                    inputMode="url"
                    autoComplete="url"
                    placeholder="yourcompany.com"
                    maxLength={180}
                    value={site}
                    onChange={(event) => setSite(event.target.value)}
                  />
                </label>
                <label>
                  {t(`${intent}.question`)}
                  <textarea
                    rows={3}
                    dir="auto"
                    maxLength={500}
                    placeholder={t(`${intent}.hint`)}
                    value={notes[intent]}
                    onChange={(event) => setNotes({ ...notes, [intent]: event.target.value })}
                  />
                </label>
                <div className="enquiry__send">
                  <a
                    href={`mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${body}`}
                    data-conversion="email"
                    data-detail={intent}
                  >
                    {t("draft")}
                  </a>
                  <a
                    href={`${WHATSAPP_URL}?text=${body}`}
                    data-conversion="whatsapp"
                    data-detail={intent}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    WhatsApp ↗
                  </a>
                </div>
                <p>{t("sendHint")}</p>
                <a className="enquiry__email" dir="ltr" href={`mailto:${EMAIL}`} data-conversion="email">{EMAIL}</a>
              </div>
              <div className="enquiry__direct">
                <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer" data-conversion="calendly">
                  {t("calendlyCta")} ↗
                </a>
                <a href={`tel:${PHONE_E164}`} data-conversion="call" dir="ltr">{PHONE_DISPLAY}</a>
                {!project && <Link href="/analysis" data-conversion="sample">{t("sample")}</Link>}
              </div>
            </>
          }
        />
      </div>
      <SiteNapFooter />
    </>
  );
}
