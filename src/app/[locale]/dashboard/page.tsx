import { setRequestLocale, getTranslations } from "next-intl/server";
import { cookies } from "next/headers";
import { redirect, Link, getPathname } from "@/i18n/navigation";
import { SiteBrandLockup } from "@/components/brand/site-brand-lockup";
import { CookieSettings } from "@/components/seo/measurement";
import { ReportChecks, PrintReport, ReviewLink } from "@/components/sections/home-v2/report-actions";
import { ReportOverview } from "@/components/sections/home-v2/report-overview";
import { ACCESS_COOKIE, REPORT_COOKIE, readReport, verifiedEmail } from "@/lib/freemium-session";
import { homepageChecks } from "@/lib/homepage-scan";
import { routing, type Locale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo-metadata";
import "@/components/sections/home-v2/dashboard.css";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "freemium.dashboard" });
  return buildPageMetadata({
    locale,
    routePath: "/dashboard",
    title: t("metadataTitle"),
    description: t("metadataDescription"),
    noIndex: true
  });
}

export default async function DashboardPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  const report = await readReport();
  const email = report && await verifiedEmail();
  if (!report || !email) return redirect({ href: "/login", locale: locale as Locale });

  const t = await getTranslations("freemium.dashboard");
  const scan = await getTranslations("companyHero.scan");
  const common = await getTranslations("common");
  const nav = await getTranslations("nav");
  const alternate = locale === "he" ? "en" : "he";
  const imageInfo = report.images
    ? scan("imageCount", { count: report.images - report.missingAlt, total: report.images })
    : scan("noImages");
  const checks = homepageChecks(report).map(({ key, issue, evidence }) => {
    return {
      key, issue, name: scan(`fields.${key}`),
      finding: issue ? scan(`problems.${key}`) :
        key === "images" ? imageInfo : evidence || scan("indexClear"),
      detail: issue ? (key === "images" ? imageInfo : evidence) : "",
      advice: key === "images" && !report.images ? "" : scan(`${issue ? "tips" : "review"}.${key}`),
    };
  }).sort((a, b) => Number(b.issue) - Number(a.issue));
  const issues = checks.filter(check => check.issue).length;

  async function signOut() {
    "use server";
    const jar = await cookies();
    jar.delete(ACCESS_COOKIE);
    jar.delete(REPORT_COOKIE);
    redirect({ href: "/", locale: locale as Locale });
  }

  return (
    <main id="main-content" className="report-page">
      <header className="report-header">
        <div className="report-shell">
          <Link href="/" aria-label={common("brandHome")}><SiteBrandLockup tone="onLight" priority /></Link>
          <div className="report-account">
            <a href={getPathname({ href: "/dashboard", locale: alternate })} hrefLang={alternate} aria-label={common("localeSwitch")}>
              {common(alternate === "he" ? "localeHe" : "localeEn")}
            </a>
            <bdi dir="ltr">{email}</bdi>
            <form action={signOut}><button type="submit">{t("signOut")}</button></form>
          </div>
        </div>
      </header>
      <div className="report-shell">
        <div className="report-heading">
          <div>
            <p>{t("title")}</p>
            <h1><bdi dir="ltr">{report.host}</bdi></h1>
          </div>
          <div className="report-tools">
            <Link href="/#hero">{scan("again")}</Link>
            <PrintReport />
          </div>
        </div>
        <ReportOverview
          total={checks.length}
          passed={checks.length - issues}
          title={scan("issues", { count: issues })}
          message={issues ? t(`priority.${checks[0].key}`) : t("allClear")}
        />
        <div className="report-layout">
          <div>
            <ReportChecks checks={checks} />
            <p className="report-scope">{scan("scope")}</p>
          </div>
          <aside>
            <section className="report-panel report-preview">
              <h2>{t("preview")}</h2>
              <div className="report-snippet">
                <div dir="ltr">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                    <circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4" ry="10"/><path d="M2 12h20"/>
                  </svg>
                  {report.host}
                </div>
                <strong dir="auto">{report.signals.title || t("noTitle")}</strong>
                <p dir="auto">{report.signals.description || t("noDescription")}</p>
              </div>
              <p>{t("previewNote")}</p>
            </section>
            <section className="report-panel report-review">
              <h2>{t("reviewTitle")}</h2>
              <p>{t("reviewBody")}</p>
              <ReviewLink host={report.host} />
            </section>
            <p className="report-retention">{t("retention")}</p>
          </aside>
        </div>
        <footer className="report-footer">
          <bdi dir="ltr">{email}</bdi>
          <Link href="/services">{nav("services")}</Link>
          <Link href="/about">{nav("about")}</Link>
          <Link href="/work">{nav("work")}</Link>
          <CookieSettings />
        </footer>
      </div>
    </main>
  );
}
