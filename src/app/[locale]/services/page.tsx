import { setRequestLocale } from "next-intl/server";
import { getTranslations } from "next-intl/server";
import { ServicesContactSection } from "@/components/sections/services/services-contact-section";
import { ServicesOutcomesSection } from "@/components/sections/services/services-outcomes-section";
import { ServicesProcessSection } from "@/components/sections/services/services-process-section";
import { ServicesV2Hero } from "@/components/sections/services-v2/services-hero";
import { TerritoryChapters } from "@/components/sections/services-v2/territory-chapters";
import "@/components/sections/site-page/site-page.css";
import { routing } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo-metadata";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "servicesPage.metadata" });

  return buildPageMetadata({
    locale,
    routePath: "/services",
    title: t("title"),
    description: t("description")
  });
}

export default async function ServicesPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <main id="main-content" className="site-page relative z-10 w-full min-w-0 pb-14">
      <ServicesV2Hero />
      <div className="sp-below">
        <TerritoryChapters />
        <ServicesProcessSection />
        <ServicesOutcomesSection />
        <ServicesContactSection />
      </div>
    </main>
  );
}
