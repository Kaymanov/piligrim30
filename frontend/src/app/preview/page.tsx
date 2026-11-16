import { getHomepagePreview } from '@/lib/homepage-server';
import { HomepageProvider } from '@/components/providers/HomepageProvider';
import { Homepage } from '@/components/home/Homepage';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { DeferredWidgets } from '@/components/layout/DeferredWidgets';
export const metadata = { title: 'Предпросмотр главной', robots: { index: false, follow: false }, referrer: 'no-referrer' };
export const dynamic = 'force-dynamic';
export default async function Preview({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  const data = token ? await getHomepagePreview(token) : null;
  if (!data) return <div className="p-container p-unavailable"><h1>Ссылка предпросмотра истекла</h1><p>Откройте новый предпросмотр из админки главной страницы.</p></div>;
  return <HomepageProvider data={data}><div className="p-preview-banner">Черновик. Отправка заявок отключена. Статьи и другие связанные записи показываются в их текущей опубликованной редакции.</div><Header /><main id="main-content"><Homepage /></main><Footer /><DeferredWidgets /></HomepageProvider>;
}
