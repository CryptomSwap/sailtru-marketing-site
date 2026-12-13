import { getTranslations, setRequestLocale } from "next-intl/server";
import { ServiceDetailSection } from "@/components/sections/service-detail-section";
import { JsonLd } from "@/components/seo/json-ld";
import { routing } from "@/i18n/routing";
import { CORE_SERVICE, absoluteUrl } from "@/lib/business";
import { breadcrumbList, faqPageNode, graph, organizationNode, serviceNode } from "@/lib/schema";
import { buildPageMetadata } from "@/lib/seo-metadata";
import "@/components/sections/site-page/site-page.css";

const PATH = "/services/ai-search-custom-ai-studio";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "serviceDetailPage.metadata" });
  return buildPageMetadata({
    locale,
    routePath: PATH,
    title: t("title"),
    description: t("description")
  });
}

export default async function ServiceDetailPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "serviceDetailPage" });
  const tNap = await getTranslations({ locale, namespace: "nap" });
  const url = absoluteUrl(locale, PATH);
  const faq = t.raw("faq") as Array<{ q: string; a: string }>;

  return (
    <main id="main-content" className="site-page relative z-10 w-full min-w-0">
      <JsonLd
        data={graph([
          organizationNode(),
          serviceNode(url, CORE_SERVICE.name, t("answer")),
          faqPageNode(url, faq),
          breadcrumbList(locale, [
            { name: tNap("home"), path: "" },
            { name: tNap("services"), path: "/services" },
            { name: t("kicker"), path: PATH }
          ])
        ])}
      />
      <ServiceDetailSection />
    </main>
  );
}
