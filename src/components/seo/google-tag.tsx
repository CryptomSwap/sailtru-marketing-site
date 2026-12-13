const GTM_ID = "GTM-TBCKF9BJ";

/** Google tag for GTM-TBCKF9BJ — verbatim from the container install guide. */
export function GoogleTag() {
  return (
    <>
      <script async src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`} />
      <script
        dangerouslySetInnerHTML={{
          __html: `window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());`
        }}
      />
    </>
  );
}
