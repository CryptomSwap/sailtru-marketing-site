import { BUSINESS_NAME } from "@/lib/business";
import type { Metadata } from "next";

type PageMetadataOptions = {
  locale: string;
  routePath: string;
  title: string;
  description: string;
  noIndex?: boolean;
};

/** Builds per-route metadata with accurate canonical, hreflang alternates, and OpenGraph URL. */
export function buildPageMetadata({
  locale,
  routePath,
  title,
  description,
  noIndex = false
}: PageMetadataOptions): Metadata {
  const normalizedPath = routePath.startsWith("/") || routePath === "" ? routePath : `/${routePath}`;
  const localizedPath = `/${locale}${normalizedPath}`;

  return {
    title,
    description,
    alternates: {
      canonical: localizedPath,
      languages: {
        en: `/en${normalizedPath}`,
        he: `/he${normalizedPath}`
      }
    },
    openGraph: {
      title,
      description,
      url: localizedPath,
      siteName: BUSINESS_NAME,
      locale: locale === "he" ? "he_IL" : "en_US",
      type: "website"
    },
    twitter: {
      card: "summary_large_image",
      title,
      description
    },
    ...(noIndex ? { robots: { index: false, follow: false } } : {})
  };
}
