'use client';
import { CaseGrid } from '@/components/home/Records';
import { getCases, type Case } from '@/lib/api';
import { useApiData } from '@/lib/useApiData';
import { useHomepage } from '@/components/providers/HomepageProvider';
export function Cases({ initial, limit, showTitle = true }: { initial?: Case[]; limit?: number; showTitle?: boolean }) {
  const { data, loading } = useApiData<Case>(getCases, [], initial);
  const section = useHomepage()?.sections.find(x => x.kind === 'cases');
  return <div className="p-section"><div className="p-container">{showTitle && <header className="p-section-heading"><div><h2>{section?.title || 'Результаты работы'}</h2><p>{section?.subtitle}</p></div></header>}{loading && <p role="status">Загружаем материалы…</p>}<CaseGrid records={limit ? data.slice(0, limit) : data} /></div></div>;
}
