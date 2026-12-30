import { setRequestLocale, getTranslations } from "next-intl/server";
import { SiteHeader } from "@/components/layout/site-header";
import { CookieSettings } from "@/components/seo/measurement";
import { ScanLoginGate } from "@/components/sections/home-v2/scan-login-gate";
import { Link, redirect } from "@/i18n/navigation";
import { summarizeScan } from "@/lib/homepage-scan";
import { readReport, verifiedEmail } from "@/lib/freemium-session";
import { routing, type Locale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo-metadata";
import "@/components/sections/site-page/site-page.css";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "freemium.gate" });
  return buildPageMetadata({
    locale,
    routePath: "/login",
    title: t("metadataTitle"),
    description: t("metadataDescription"),
    noIndex: true
  });
}

export default async function LoginPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  const report = await readReport();
  if (report && await verifiedEmail()) return redirect({ href: "/dashboard", locale: locale as Locale });
  const t = await getTranslations("freemium.dashboard");

  return (
    <main id="main-content" className="site-page relative z-10 w-full min-w-0">
      <section className="sp-hero scan-auth-page">
        <div className="sp-hero__wash" aria-hidden />
        <div className="sp-hero__grain" aria-hidden />
        <div className="sp-hero__inner">
          <SiteHeader />
          <section className="scan-panel">
            {report ? (
              <>
                <h1 dir="ltr">{report.host}</h1>
                <ScanLoginGate preview={{ ...summarizeScan(report), access: "email", id: report.id }} />
              </>
            ) : (
              <>
                <h1>{t("emptyTitle")}</h1>
                <p>{t("emptyBody")}</p>
              </>
            )}
            <Link href="/#hero">{t("emptyCta")} →</Link>
            <footer><CookieSettings /></footer>
          </section>
        </div>
      </section>
    </main>
  );
}
