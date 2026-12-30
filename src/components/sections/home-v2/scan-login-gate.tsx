"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import type { ScanPreview } from "@/lib/homepage-scan";
import { measure } from "@/lib/measurement";
import "./scan-login-gate.css";

export function ScanSummary({ preview }: { preview: ScanPreview }) {
  const t = useTranslations("companyHero.scan");
  return (
    <div className="scan-summary">
      <p>{t("summary", { total: preview.total })}</p>
      <h2>{t("issues", { count: preview.issues })}</h2>
      <div className="scan-summary__bar" aria-hidden>
        {Array.from({ length: preview.total }, (_, i) => (
          <i key={i} data-issue={i < preview.issues} />
        ))}
      </div>
    </div>
  );
}

export function ScanLoginGate({ preview }: { preview: ScanPreview }) {
  const t = useTranslations("freemium.gate");
  const scan = useTranslations("companyHero.scan");
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [wait, setWait] = useState(0);
  const { first } = preview;

  useEffect(() => {
    if (!wait) return;
    const timer = window.setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  async function submit(event: FormEvent, verify: boolean) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/freemium/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, id: preview.id, code: verify ? code : undefined }),
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) {
        const errors: Record<number, string> = { 400: "invalid", 401: "incorrect", 409: "expired", 429: "limited" };
        setError(errors[response.status] ?? "error");
      } else if (verify) {
        measure(response.headers.get("X-Sailtru-Signup") === "1" ? "sign_up" : "login", { method: "email" });
        router.replace("/dashboard");
        return;
      } else {
        setWait(60);
        setSent(true);
        setCode("");
      }
    } catch {
      setError("error");
    }
    setPending(false);
  }

  return (
    <>
      <ScanSummary preview={preview} />
      <div className="scan-insight">
        <h3>{scan(first.issue ? `problems.${first.key}` : "complete")}</h3>
        {first.evidence && !first.issue && <blockquote dir="auto">{first.evidence}</blockquote>}
        <p>{scan(first.issue ? `tips.${first.key}` : "completeTip")}</p>
      </div>
      <div className="scan-gate">
        {preview.access === "session" ? (
          <Link href="/dashboard" className="scan-primary" prefetch={false}>{t("open")} →</Link>
        ) : preview.access === "unavailable" ? (
          <p>{t("unavailable")}</p>
        ) : (
          <form onSubmit={event => submit(event, sent)}>
            <h3>{t(sent ? "check" : "title")}</h3>
            <p aria-live="polite">{sent ? t("sent", { email }) : t("body", { total: preview.total })}</p>
            <div className="scan-gate__row">
              {sent ? (
                <input key="code" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}"
                  required autoFocus maxLength={6} dir="ltr" aria-label={t("code")} placeholder="000000"
                  value={code} onChange={event => setCode(event.target.value)} />
              ) : (
                <input key="email" type="email" autoComplete="email" dir="ltr" maxLength={200} required
                  aria-label={t("emailLabel")} placeholder={t("emailPlaceholder")}
                  value={email} onChange={event => setEmail(event.target.value)} />
              )}
              <button className="scan-primary" type="submit" disabled={pending}>
                {t(pending ? "pending" : sent ? "open" : "submit")}
                <span aria-hidden>→</span>
              </button>
            </div>
            {error && <p role="alert">{t(error)}</p>}
            {sent ? (
              <div className="scan-gate__links">
                <button type="button" disabled={pending} onClick={() => { setSent(false); setCode(""); setError(""); }}>
                  {t("change")}
                </button>
                <button type="button" disabled={pending || wait > 0} onClick={event => submit(event, false)}>
                  {wait ? t("wait", { seconds: wait }) : t("resend")}
                </button>
              </div>
            ) : <small>{t("note")}</small>}
          </form>
        )}
      </div>
    </>
  );
}
