'use client';
import Script from 'next/script';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

export function Analytics({ yandex, google }: { yandex: string; google: string }) {
  const pathname = usePathname();
  const previous = useRef('');
  useEffect(() => {
    if (pathname === '/preview') return;
    const initialized = window.piligrimAnalytics?.yandex;
    window.piligrimAnalytics = { yandex, google };
    if (yandex && !window.ym) {
      const queue: NonNullable<Window['ym']> = (...args) => { (queue.a ??= []).push(args); };
      queue.l = Date.now();
      window.ym = queue;
    }
    if (yandex && initialized !== yandex) window.ym?.(yandex, 'init', {
      defer: true, webvisor: false, clickmap: false, trackLinks: false, accurateTrackBounce: true,
    });
    const url = window.location.origin + pathname;
    if (yandex && previous.current !== url) {
      window.ym?.(yandex, 'hit', url, { title: document.title, referer: previous.current || document.referrer });
    }
    previous.current = url;
  }, [yandex, google, pathname]);
  if (pathname === '/preview') return null;
  return <>
    {yandex && <Script id="piligrim-metrika" src="https://mc.yandex.ru/metrika/tag.js" strategy="afterInteractive" />}
    {google && <>
      <Script id="piligrim-ga4" src={`https://www.googletagmanager.com/gtag/js?id=${google}`} strategy="afterInteractive" />
      <Script id="piligrim-ga4-init" strategy="afterInteractive">{`
        window.dataLayer = window.dataLayer || [];
        window.gtag = window.gtag || function(){window.dataLayer.push(Array.from(arguments));};
        window.gtag('js', new Date());
        window.gtag('config', ${JSON.stringify(google)}, {allow_google_signals: false, allow_ad_personalization_signals: false});
      `}</Script>
    </>}
  </>;
}
