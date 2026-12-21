import Script from "next/script";
import { GTM_ID } from "@/data/site";

/**
 * Loads the Google Tag Manager container, which runs Google Analytics.
 * It loads in production builds only, so local development sends no hits.
 */
export function GoogleTagManager() {
  if (process.env.NODE_ENV !== "production") return null;
  return (
    <>
      <Script id="gtm-init">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`}
      </Script>
      <Script id="gtm" src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`} />
    </>
  );
}
