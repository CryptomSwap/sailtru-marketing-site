"use client";

import { useLocale, useTranslations } from "next-intl";
import { useId, useState } from "react";
import { readReportOutcome, reportMailto, TEAM_EMAIL } from "@/lib/report-request-shared";
import "./scan-login-gate.css";

type ScanLoginGateProps = {
  host?: string;
};

type Status = "form" | "sent" | "not_sent";

/**
 * Report request form. It only sends a request to the SailTru team; no check runs here.
 * "Received" is shown only after the server confirms the request reached the team.
 */
export function ScanLoginGate({ host = "" }: ScanLoginGateProps) {
  const t = useTranslations("reportRequest.gate");
  const locale = useLocale();
  const titleId = useId();
  const [website, setWebsite] = useState(host);
  const [email, setEmail] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState<Status>("form");

  const shownHost = website.trim() || host;

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setInvalid(false);
    let outcome: ReturnType<typeof readReportOutcome> = "not_sent";
    try {
      const response = await fetch("/api/report-request", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, host: shownHost, locale }),
      });
      const body: unknown = await response.json().catch(() => null);
      outcome = readReportOutcome(response.status, body);
    } catch {
      outcome = "not_sent";
    }
    setPending(false);
    if (outcome === "invalid") {
      setInvalid(true);
      return;
    }
    setStatus(outcome);
  }

  if (status === "sent") {
    return (
      <div className="scan-gate">
        <div className="scan-gate__panel" aria-labelledby={titleId} role="status">
          <p className="scan-gate__kicker">{t("sentKicker")}</p>
          <h1 id={titleId} className="scan-gate__title">
            {t("sentTitle")}
          </h1>
          <p className="scan-gate__body">{t("sentBody", { host: shownHost, email: email.trim() })}</p>
        </div>
      </div>
    );
  }

  if (status === "not_sent") {
    const mailto = reportMailto(
      t("mailtoSubject", { host: shownHost }),
      t("mailtoBody", { host: shownHost, email: email.trim() })
    );
    return (
      <div className="scan-gate">
        <div className="scan-gate__panel" aria-labelledby={titleId} role="alert">
          <p className="scan-gate__kicker">{t("notSentKicker")}</p>
          <h1 id={titleId} className="scan-gate__title">
            {t("notSentTitle")}
          </h1>
          <p className="scan-gate__body">{t("notSentBody")}</p>
          <div className="scan-gate__actions">
            <a className="scan-gate__submit" href={mailto}>
              {t("mailtoCta", { address: TEAM_EMAIL })}
            </a>
            <button className="scan-gate__retry" type="button" onClick={() => setStatus("form")}>
              {t("retry")}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="scan-gate">
      <div className="scan-gate__panel" aria-labelledby={titleId}>
        <p className="scan-gate__kicker">{t("kicker")}</p>
        <h1 id={titleId} className="scan-gate__title">
          {t("title")}
        </h1>
        <p className="scan-gate__body">{host ? t("body", { host }) : t("bodyNoHost")}</p>
        <form className="scan-gate__form" onSubmit={onSubmit}>
          {host ? null : (
            <>
              <label className="scan-gate__label" htmlFor="scan-gate-website">
                {t("websiteLabel")}
              </label>
              <input
                id="scan-gate-website"
                className="scan-gate__input scan-gate__input--spaced"
                type="text"
                inputMode="url"
                autoComplete="url"
                placeholder={t("websitePlaceholder")}
                value={website}
                required
                maxLength={253}
                onChange={(event) => setWebsite(event.target.value)}
              />
            </>
          )}
          <label className="scan-gate__label" htmlFor="scan-gate-email">
            {t("emailLabel")}
          </label>
          <input
            id="scan-gate-email"
            className="scan-gate__input"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder={t("emailPlaceholder")}
            value={email}
            required
            maxLength={200}
            autoFocus={Boolean(host)}
            onChange={(event) => setEmail(event.target.value)}
          />
          {invalid ? <p className="scan-gate__error">{t("error")}</p> : null}
          <p className="scan-gate__note">{t("note")}</p>
          <div className="scan-gate__actions">
            <button className="scan-gate__submit" type="submit" disabled={pending}>
              {pending ? t("pending") : t("submit")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
