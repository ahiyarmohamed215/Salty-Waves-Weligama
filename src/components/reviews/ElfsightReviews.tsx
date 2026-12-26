"use client";

import Script from "next/script";

const ELFSIGHT_APP_ID = "8f068d7f-4582-4f0b-8c42-277b7fbb5b94";

/**
 * Live Elfsight All-in-One Reviews widget (Google Maps + Tripadvisor).
 * Loads `platform.js` asynchronously after hydration without blocking LCP.
 */
export function ElfsightReviews() {
  return (
    <div className="mt-10 min-h-[14rem] rounded-[2rem] bg-white p-4 shadow-soft ring-1 ring-ocean/8 sm:mt-12 sm:p-7">
      <Script src="https://elfsightcdn.com/platform.js" strategy="afterInteractive" />
      <div className={`elfsight-app-${ELFSIGHT_APP_ID}`} data-elfsight-app-lazy />
    </div>
  );
}
