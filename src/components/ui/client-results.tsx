import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Reveal } from "./motion-primitives";
import { RevealHeading } from "./reveal-heading";
import "./client-results.css";

export function ClientResults({ revealTitle = false }: { revealTitle?: boolean }) {
  const t = useTranslations("workPage");
  const title = "Laba Records";
  return (
    <Reveal className="client-results" y={18} duration={0.7}>
      <div>
        <p className="client-results__label">{t("resultLabel")}</p>
        {revealTitle ? <RevealHeading dir="ltr" text={title} /> : <h2 dir="ltr">{title}</h2>}
        <Link href="/reviews">{t("readReview")} <span aria-hidden>↗</span></Link>
      </div>
      <dl>
        <div><dt>{t("traffic")}</dt><dd dir="ltr">+275%</dd></div>
        <div><dt>{t("conversions")}</dt><dd dir="ltr">≈10×</dd></div>
      </dl>
      <p className="client-results__note">{t("limits")}</p>
    </Reveal>
  );
}
