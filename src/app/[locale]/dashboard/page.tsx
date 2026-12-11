import { redirect } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

/** The old preview workspace showed sample findings. Report requests now live on /login. */
export default async function DashboardPage({ params }: PageProps) {
  const { locale } = await params;
  redirect({ href: "/login", locale: locale as Locale });
}
