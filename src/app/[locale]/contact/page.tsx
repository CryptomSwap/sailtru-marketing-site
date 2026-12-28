import { getTranslations, setRequestLocale } from "next-intl/server";
import { ContactPageSection } from "@/components/sections/contact-page-section";
import { JsonLd } from "@/components/seo/json-ld";
import { routing } from "@/i18n/routing";
import { absoluteUrl } from "@/lib/business";
import { breadcrumbList, contactPageNode, graph, localBusinessNode, organizationNode } from "@/lib/schema";
import { buildPageMetadata } from "@/lib/seo-metadata";
import "@/components/sections/site-page/site-page.css";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ intent?: string | string[] }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "contactPage.metadata" });
  return buildPageMetadata({
    locale,
    routePath: "/contact",
    title: t("title"),
    description: t("description")
  });
}

export default async function ContactPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  const intent = (await searchParams).intent === "project" ? "project" : "review";
  const tNap = await getTranslations({ locale, namespace: "nap" });
  const url = absoluteUrl(locale, "/contact");

  return (
    <main id="main-content" className="site-page relative z-10 w-full min-w-0">
      <JsonLd
        data={graph([
          organizationNode(),
          localBusinessNode(url),
          contactPageNode(url),
          breadcrumbList(locale, [
            { name: tNap("home"), path: "" },
            { name: tNap("contact"), path: "/contact" }
          ])
        ])}
      />
      <ContactPageSection key={intent} initialIntent={intent} />
    </main>
  );
}
