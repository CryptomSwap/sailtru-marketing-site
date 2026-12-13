import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CompanyHero } from "@/components/sections/home-v2/company-hero";
import { HomeScanSurface } from "@/components/sections/home-v2/home-scan-surface";
import { HarborHome } from "@/components/harbor/harbor-home";
import { JsonLd } from "@/components/seo/json-ld";
import { routing } from "@/i18n/routing";
import { absoluteUrl } from "@/lib/business";
import { faqPageNode, graph, localBusinessNode, organizationNode, websiteNode } from "@/lib/schema";
import { buildPageMetadata } from "@/lib/seo-metadata";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "companyHero.meta" });
  return buildPageMetadata({
    locale,
    routePath: "",
    title: t("title"),
    description: t("description")
  });
}

/** Cobalt above the fold flows into the canonical 3D harbor story. */
export default async function HomePage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "common" });
  const faq = await getTranslations({ locale, namespace: "harbor.faq" });
  const items = faq.raw("items") as Array<{ q: string; a: string }>;
  const url = absoluteUrl(locale, "");
  return (
    <>
      <JsonLd
        data={graph([
          organizationNode(),
          websiteNode(),
          localBusinessNode(url),
          faqPageNode(url, items)
        ])}
      />
      <HarborHome skipLabel={t("skipToContent")} scene3d hero={<HomeScanSurface><CompanyHero /></HomeScanSurface>} />
    </>
  );
}
