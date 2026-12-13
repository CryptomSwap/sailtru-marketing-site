import { getTranslations, setRequestLocale } from "next-intl/server";
import { FaqPageSection } from "@/components/sections/faq-page-section";
import { JsonLd } from "@/components/seo/json-ld";
import { routing } from "@/i18n/routing";
import { absoluteUrl } from "@/lib/business";
import { breadcrumbList, faqPageNode, graph, organizationNode } from "@/lib/schema";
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
  const t = await getTranslations({ locale, namespace: "faqPage.metadata" });
  return buildPageMetadata({
    locale,
    routePath: "/faq",
    title: t("title"),
    description: t("description")
  });
}

export default async function FaqRoute({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "faqPage" });
  const tNap = await getTranslations({ locale, namespace: "nap" });
  const url = absoluteUrl(locale, "/faq");
  const items = t.raw("items") as Array<{ q: string; a: string }>;

  return (
    <main id="main-content" className="site-page relative z-10 w-full min-w-0">
      <JsonLd
        data={graph([
          organizationNode(),
          faqPageNode(url, items),
          breadcrumbList(locale, [
            { name: tNap("home"), path: "" },
            { name: t("kicker"), path: "/faq" }
          ])
        ])}
      />
      <FaqPageSection />
    </main>
  );
}
