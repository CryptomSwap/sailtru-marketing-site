import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { HarborHeader } from "@/components/harbor/harbor-header";
import { HarborFooter, SampleReportSection } from "@/components/harbor/harbor-sections";
import "@/components/harbor/harbor-page.css";
import { routing } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo-metadata";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "harbor.sample.meta" });
  return buildPageMetadata({
    locale,
    routePath: "/analysis",
    title: t("title"),
    description: t("description")
  });
}

export default async function AnalysisPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "common" });
  return (
    <div className="harbor harbor--report">
      <a className="harbor-skip" href="#main-content">{t("skipToContent")}</a>
      <HarborHeader standalone />
      <main id="main-content" className="harbor-main">
        <SampleReportSection standalone />
      </main>
      <HarborFooter />
    </div>
  );
}
