"use client";

import Script from "next/script";

export default function AgentforceChat() {
  return (
    <Script
      id="agentforce-bootstrap"
      src="https://orgfarm-18997ef5dd-dev-ed.develop.my.site.com/ESWMessagin1782331428796/assets/js/bootstrap.min.js"
      strategy="afterInteractive"
      onLoad={() => {
        try {
          const bootstrap = (window as any).embeddedservice_bootstrap;
          if (bootstrap) {
            bootstrap.settings.language = 'en_US';
            bootstrap.init(
              '00Dfj00000QwO80',
              'Messagin',
              'https://orgfarm-18997ef5dd-dev-ed.develop.my.site.com/ESWMessagin1782331428796',
              {
                scrt2URL: 'https://orgfarm-18997ef5dd-dev-ed.develop.my.salesforce-scrt.com'
              }
            );
          }
        } catch (err) {
          console.error('Error loading Embedded Messaging: ', err);
        }
      }}
    />
  );
}
