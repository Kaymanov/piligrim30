import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import Script from 'next/script';
import './globals.css';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { HomepageProvider } from '@/components/providers/HomepageProvider';
import { SiteShell } from '@/components/layout/SiteShell';
import { getHomepageSSR } from '@/lib/homepage-server';
import { getSEOConfiguration, productionIndexingAllowed, PRODUCTION_ORIGIN } from '@/lib/seo';
import { OrganizationSchema } from '@/components/seo/JsonLd';
import { Analytics } from '@/components/seo/Analytics';
import { analyticsIDs } from '@/lib/analytics';
import { THEME_INIT_SCRIPT } from '@/lib/theme';

export const dynamic = 'force-dynamic';
export const viewport: Viewport = { themeColor: '#ffffff' };
const golos = localFont({ src: './fonts/GolosText-Variable.woff2', variable: '--font-golos', display: 'swap', weight: '400 900' });
export async function generateMetadata(): Promise<Metadata> {
  const config = await getSEOConfiguration();
  return { metadataBase: new URL(PRODUCTION_ORIGIN), title: config.site_name, description: config.default_description,
    robots: { index: productionIndexingAllowed() && config.indexing_enabled, follow: productionIndexingAllowed() },
    verification: { ...(config.google_verification && { google: config.google_verification }), ...(config.yandex_verification && { yandex: config.yandex_verification }) } };
}
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const data = await getHomepageSSR();
  const counters = analyticsIDs(data?.settings || {});
  return <html lang="ru" data-scroll-behavior="smooth" className={`${golos.variable} antialiased`} suppressHydrationWarning><head><Script id="piligrim-theme-init" strategy="beforeInteractive">{THEME_INIT_SCRIPT}</Script></head><body><ThemeProvider><HomepageProvider data={data}><SiteShell>{children}</SiteShell><OrganizationSchema />{productionIndexingAllowed() && (counters.yandex || counters.google) && <Analytics {...counters} />}</HomepageProvider></ThemeProvider></body></html>;
}
