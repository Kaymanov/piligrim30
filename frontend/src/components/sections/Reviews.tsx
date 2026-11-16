'use client';
import { ReviewGrid } from '@/components/home/Records';
import { getReviews, type Review } from '@/lib/api';
import { useApiData } from '@/lib/useApiData';
import { useHomepage } from '@/components/providers/HomepageProvider';
export function Reviews({ initial, showTitle = true }: { showTitle?: boolean; initial?: Review[] }) {
  const { data, loading } = useApiData<Review>(getReviews, [], initial);
  const section = useHomepage()?.sections.find(x => x.kind === 'reviews');
  return <section className="p-section"><div className="p-container">{showTitle && <header className="p-section-heading"><div><h2>{section?.title || 'Отзывы о работе кабинета'}</h2><p>{section?.subtitle}</p></div></header>}{loading && <p role="status">Загружаем отзывы…</p>}<ReviewGrid records={data} /></div></section>;
}
