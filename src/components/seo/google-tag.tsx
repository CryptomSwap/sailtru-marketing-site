export const GTM_ID = "GTM-TBCKF9BJ";

const GTAG_BOOTSTRAP = `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GTM_ID}');`;

/** Google tag for GTM-TBCKF9BJ. One tag per page, first thing in <head>. */
export function GoogleTag() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: GTAG_BOOTSTRAP }} />
      <script async src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`} />
    </>
  );
}

/** GTM noscript fallback — immediately after <body>. */
export function GoogleTagNoscript() {
  return (
    <noscript>
      <iframe
        src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
        height="0"
        width="0"
        style={{ display: "none", visibility: "hidden" }}
        title="Google Tag Manager"
      />
    </noscript>
  );
}
