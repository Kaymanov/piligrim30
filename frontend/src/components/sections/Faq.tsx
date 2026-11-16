'use client';
import { FaqList } from '@/components/home/Records';
import { getFAQ, type FAQ } from '@/lib/api';
import { useApiData } from '@/lib/useApiData';
import { useHomepage } from '@/components/providers/HomepageProvider';
export function Faq({ initial, showTitle = true }: { showTitle?: boolean; initial?: FAQ[] }) {
  const { data, loading } = useApiData<FAQ>(getFAQ, [], initial);
  const section = useHomepage()?.sections.find(x => x.kind === 'faq');
  return <section className="p-section"><div className="p-container">{showTitle && <header className="p-section-heading"><h2>{section?.title || 'Часто задаваемые вопросы'}</h2></header>}{loading && <p role="status">Загружаем вопросы…</p>}<FaqList records={data} /></div></section>;
}
