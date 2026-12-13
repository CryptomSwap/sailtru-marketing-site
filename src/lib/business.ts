/** Canonical public facts. Do not invent city, ratings, or extra reviews. */

export const SITE_URL = "https://sailtru.com";
export const BUSINESS_NAME = "SailTru";
export const LEGAL_NAME = "SailTrue";
export const EMAIL = "team@sailtru.com";
export const PHONE_E164 = "+972547634464";
export const PHONE_DISPLAY = "+972 54-763-4464";
export const WHATSAPP_URL = "https://wa.me/972547634464";
export const CALENDLY_URL = "https://calendly.com/sailtrue";
export const TELEGRAM_URL = "https://t.me/Tom_Iram";
export const LINKEDIN_URL = "https://www.linkedin.com/company/sailtru/";
export const INSTAGRAM_URL = "https://www.instagram.com/sailtrue/";
export const FOUNDER_GIVEN_NAME = "Tom";
export const LOGO_URL = `${SITE_URL}/images/sailtrue-wordmark.png`;
export const MARK_URL = `${SITE_URL}/images/sailtrue-mark.png`;

export const SAME_AS = [LINKEDIN_URL, INSTAGRAM_URL, TELEGRAM_URL] as const;

export const DESCRIPTION =
  "SailTru helps teams win AI Search and Google visibility, ship supervised Custom AI workflows, and run SailTru Studio campaigns — from evidence to a live system.";

export const SERVICE_OFFERINGS = [
  {
    id: "ai-visibility",
    name: "AI Visibility & AEO",
    path: "/services/ai-search-custom-ai-studio",
    description:
      "Track how ChatGPT, Perplexity, Gemini, and Google describe a brand, then ship SEO, schema, and content fixes that make those answers accurate."
  },
  {
    id: "custom-ai",
    name: "Custom AI",
    path: "/services/ai-search-custom-ai-studio",
    description:
      "Build supervised specialist agents connected to CRM, inbox, and company context. Drafts stage for human approval before anything sends."
  },
  {
    id: "studio",
    name: "SailTru Studio",
    path: "/services/ai-search-custom-ai-studio",
    description:
      "Turn website intelligence and competitor research into video ads, social content, and campaign pages staged for review."
  }
] as const;

export const CORE_SERVICE = {
  name: "AI Search, Custom AI & Studio",
  path: "/services/ai-search-custom-ai-studio",
  description:
    "SailTru’s core engagement: measure AI Search and Google visibility, prioritize what to fix, then implement Custom AI workflows and SailTru Studio campaigns."
} as const;

export const LABA_REVIEW = {
  author: "Laba Records",
  quote:
    "SailTru helped us turn our website into a real growth channel. Traffic grew by 275%, with roughly 10× more conversions and paying clients.",
  metric: "+275% traffic"
} as const;

export function absoluteUrl(locale: string, path: string) {
  const normalized = path.startsWith("/") || path === "" ? path : `/${path}`;
  return `${SITE_URL}/${locale}${normalized}`;
}
