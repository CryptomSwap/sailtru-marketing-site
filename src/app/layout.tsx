import { hasLocale } from "next-intl";
import { getLocale } from "next-intl/server";
import { heebo, newsreader, plexMono, plusJakartaSans } from "@/lib/fonts";
import { routing } from "@/i18n/routing";
import "./globals.css";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  let locale = routing.defaultLocale;
  try {
    const requested = await getLocale();
    if (hasLocale(routing.locales, requested)) locale = requested;
  } catch {
    locale = routing.defaultLocale;
  }
  const isRtl = locale === "he";

  return (
    <html
      lang={locale}
      dir={isRtl ? "rtl" : "ltr"}
      className={`${plusJakartaSans.variable} ${heebo.variable} ${newsreader.variable} ${plexMono.variable}`}
      suppressHydrationWarning
    >
      <body className={`font-sans antialiased ${isRtl ? "locale-he" : "locale-en"}`}>
        {children}
      </body>
    </html>
  );
}
