import {
  BUSINESS_NAME,
  DESCRIPTION,
  EMAIL,
  FOUNDER_GIVEN_NAME,
  LABA_REVIEW,
  LEGAL_NAME,
  LOGO_URL,
  PHONE_E164,
  SAME_AS,
  SERVICE_OFFERINGS,
  SITE_URL,
  TELEGRAM_URL,
  absoluteUrl
} from "@/lib/business";

type Node = Record<string, unknown>;

const ORG_ID = `${SITE_URL}/#organization`;
const SITE_ID = `${SITE_URL}/#website`;
const FOUNDER_ID = `${SITE_URL}/#founder`;

export function organizationNode(): Node {
  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: BUSINESS_NAME,
    legalName: LEGAL_NAME,
    url: SITE_URL,
    logo: LOGO_URL,
    email: EMAIL,
    telephone: PHONE_E164,
    description: DESCRIPTION,
    sameAs: [...SAME_AS],
    founder: { "@id": FOUNDER_ID }
  };
}

export function personNode(): Node {
  return {
    "@type": "Person",
    "@id": FOUNDER_ID,
    name: FOUNDER_GIVEN_NAME,
    jobTitle: "Founder",
    worksFor: { "@id": ORG_ID },
    sameAs: [TELEGRAM_URL]
  };
}

export function localBusinessNode(pageUrl: string): Node {
  return {
    "@type": ["LocalBusiness", "ProfessionalService"],
    "@id": `${pageUrl}#localbusiness`,
    name: BUSINESS_NAME,
    legalName: LEGAL_NAME,
    url: SITE_URL,
    image: LOGO_URL,
    email: EMAIL,
    telephone: PHONE_E164,
    description: DESCRIPTION,
    sameAs: [...SAME_AS],
    parentOrganization: { "@id": ORG_ID }
  };
}

export function websiteNode(): Node {
  return {
    "@type": "WebSite",
    "@id": SITE_ID,
    url: SITE_URL,
    name: BUSINESS_NAME,
    description: DESCRIPTION,
    inLanguage: ["en", "he"],
    publisher: { "@id": ORG_ID }
  };
}

export function breadcrumbList(locale: string, crumbs: { name: string; path: string }[]): Node {
  return {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(locale, crumb.path)
    }))
  };
}

export function faqPageNode(url: string, items: { q: string; a: string }[]): Node {
  return {
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    url,
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a
      }
    }))
  };
}

export function serviceNode(url: string, name: string, description: string): Node {
  return {
    "@type": "Service",
    "@id": `${url}#service`,
    name,
    description,
    url,
    provider: { "@id": ORG_ID },
    serviceType: name,
    areaServed: "Worldwide"
  };
}

export function serviceItemList(locale: string): Node {
  return {
    "@type": "ItemList",
    name: `${BUSINESS_NAME} services`,
    itemListElement: SERVICE_OFFERINGS.map((offering, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: offering.name,
      url: absoluteUrl(locale, offering.path),
      description: offering.description
    }))
  };
}

export function reviewGraph(pageUrl: string): Node[] {
  const reviewId = `${pageUrl}#review-laba`;
  return [
    {
      "@type": "Review",
      "@id": reviewId,
      url: pageUrl,
      itemReviewed: { "@id": ORG_ID },
      author: {
        "@type": "Organization",
        name: LABA_REVIEW.author
      },
      reviewBody: LABA_REVIEW.quote,
      name: `${LABA_REVIEW.author} on ${BUSINESS_NAME}`
    }
  ];
}

export function contactPageNode(url: string): Node {
  return {
    "@type": "ContactPage",
    "@id": `${url}#contactpage`,
    url,
    name: `Contact ${BUSINESS_NAME}`,
    about: { "@id": ORG_ID }
  };
}

export function graph(nodes: Node[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@graph": nodes
  };
}

export { ORG_ID, SITE_ID };
