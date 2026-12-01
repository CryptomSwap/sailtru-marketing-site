import Script from "next/script";

type AnalyticsProps = {
  measurementId?: string;
};

const GA_ID_PATTERN = /^G-[A-Z0-9]+$/i;

/** Loads only when NEXT_PUBLIC_GA_MEASUREMENT_ID is configured — no secrets in repo. */
export function AnalyticsBeacon({ measurementId }: AnalyticsProps) {
  const id = (measurementId ?? process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID)?.trim();
  if (!id || !GA_ID_PATTERN.test(id)) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${id}`}
        strategy="afterInteractive"
      />
      <Script id="sailtru-ga-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js', new Date());gtag('config', '${id}');`}
      </Script>
    </>
  );
}
