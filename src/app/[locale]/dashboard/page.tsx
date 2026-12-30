import { setRequestLocale, getTranslations } from "next-intl/server";
import { cookies } from "next/headers";
import { redirect, Link } from "@/i18n/navigation";
import { SiteHeader } from "@/components/layout/site-header";
import { CookieSettings } from "@/components/seo/measurement";
import { ScanSummary } from "@/components/sections/home-v2/scan-login-gate";
import { ReportActions } from "@/components/sections/home-v2/report-actions";
import { ACCESS_COOKIE, REPORT_COOKIE, readReport, verifiedEmail } from "@/lib/freemium-session";
import { homepageChecks, summarizeScan } from "@/lib/homepage-scan";
import { routing, type Locale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo-metadata";
import "@/components/sections/site-page/site-page.css";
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
  const preview = { ...summarizeScan(report), id: report.id, access: "session" as const };
  const checks = homepageChecks(report);

  async function signOut() {
    "use server";
    const jar = await cookies();
    jar.delete(ACCESS_COOKIE);
    jar.delete(REPORT_COOKIE);
    redirect({ href: "/", locale: locale as Locale });
  }

  return (
    <main id="main-content" className="site-page report-page">
      <div className="sp-hero scan-auth-page">
        <div className="sp-hero__inner"><SiteHeader /></div>
      </div>
      <div className="report-shell">
        <div className="report-account">
          <bdi>{email}</bdi>
          <form action={signOut}><button type="submit">{t("signOut")}</button></form>
        </div>
        <p className="report-kicker">{t("title")}</p>
        <h1><bdi dir="ltr">{report.host}</bdi></h1>
        <ScanSummary preview={preview} />
        <p className="report-scope">{scan("scope")}</p>
        {([true, false] as const).map(issue => {
          const group = checks.filter(check => check.issue === issue);
          if (!group.length) return null;
          return (
            <section className="report-group" key={String(issue)}>
              <h2>{t(issue ? "priorities" : "found")}</h2>
              {group.map(({ key, evidence }, index) => (
                <article key={key} data-issue={issue}>
                  <span aria-hidden>{issue ? String(index + 1).padStart(2, "0") : "✓"}</span>
                  <div>
                    <h3>{scan(`fields.${key}`)}</h3>
                    <p className="report-evidence">
                      {issue && <span>{scan(`problems.${key}`)} </span>}
                      {key === "images" ? (report.images ? scan("imageCount", { count: report.images - report.missingAlt, total: report.images }) : scan("noImages"))
                        : evidence ? <bdi>{evidence}</bdi> : !issue && scan("indexClear")}
                    </p>
                    {(key !== "images" || report.images > 0) && <p>{scan(`${issue ? "tips" : "review"}.${key}`)}</p>}
                  </div>
                </article>
              ))}
            </section>
          );
        })}
        <div className="report-end">
          <h2>{scan("next")}</h2>
          <ReportActions host={report.host} />
          <p className="report-scope">{t("retention")}</p>
          <Link href="/#hero">{scan("again")}</Link>
          <footer><CookieSettings /></footer>
        </div>
      </div>
    </main>
  );
}
