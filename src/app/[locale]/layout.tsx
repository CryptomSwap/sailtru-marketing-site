import { BUSINESS_NAME } from "@/lib/business";
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { FloatingContactStack } from "@/components/ui/floating-contact-stack";
import { DiagnosticScanProvider } from "@/components/diagnostics/diagnostic-scan-context";
import { MotionProvider } from "@/components/ui/motion-primitives";
import { GoogleTag } from "@/components/seo/google-tag";
import { GoogleTagRouteViews } from "@/components/seo/google-tag-route-views";
import { MetaPixel } from "@/components/seo/meta-pixel";
import { MetaPixelRouteViews } from "@/components/seo/meta-pixel-route-views";
import { OrganizationJsonLd } from "@/components/seo/organization-json-ld";
import { ConversionEvents } from "@/components/seo/conversion-events";
import { routing, type Locale } from "@/i18n/routing";

type LayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover"
};

export async function generateMetadata({ params }: LayoutProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });

  return {
    title: t("title"),
    description: t("description"),
    metadataBase: new URL("https://sailtru.com"),
    openGraph: {
      title: t("title"),
      description: t("description"),
      siteName: BUSINESS_NAME,
      locale: locale === "he" ? "he_IL" : "en_US",
      type: "website"
    },
    twitter: {
      card: "summary_large_image",
      title: t("title"),
      description: t("description")
    },
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "48x48" },
        { url: "/icon.png", type: "image/png", sizes: "512x512" }
      ],
      apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }]
    },
    other: {
      "facebook-domain-verification": "ffxi9cz7hrcr8v7iv7962npllol4co"
    }
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as Locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <>
      <GoogleTag />
      <MetaPixel />
      <OrganizationJsonLd />
      <NextIntlClientProvider locale={locale} messages={messages}>
        <MotionProvider>
          <DiagnosticScanProvider>{children}</DiagnosticScanProvider>
          <ConversionEvents />
          <GoogleTagRouteViews />
          <MetaPixelRouteViews />
          <FloatingContactStack />
        </MotionProvider>
      </NextIntlClientProvider>
    </>
  );
}
