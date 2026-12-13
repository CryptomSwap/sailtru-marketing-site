import { getTranslations, setRequestLocale } from "next-intl/server";
import { AboutPageSection } from "@/components/sections/about-page-section";
import { JsonLd } from "@/components/seo/json-ld";
import { routing } from "@/i18n/routing";
import { breadcrumbList, graph, organizationNode, personNode } from "@/lib/schema";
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
  const t = await getTranslations({ locale, namespace: "aboutPage.metadata" });
  return buildPageMetadata({
    locale,
    routePath: "/about",
    title: t("title"),
    description: t("description")
  });
}

export default async function AboutPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "aboutPage" });
  const tNap = await getTranslations({ locale, namespace: "nap" });

  return (
    <main id="main-content" className="site-page relative z-10 w-full min-w-0">
      <JsonLd
        data={graph([
          organizationNode(),
          personNode(),
          breadcrumbList(locale, [
            { name: tNap("home"), path: "" },
            { name: t("kicker"), path: "/about" }
          ])
        ])}
      />
      <AboutPageSection />
    </main>
  );
}
