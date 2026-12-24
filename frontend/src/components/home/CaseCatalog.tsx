'use client';
import { useSearchParams } from 'next/navigation';
import type { Case } from '@/lib/api';
import { CaseGrid } from './CaseGrid';
import { CaseMockGrid } from './CaseMockGrid';
import { PageIntro } from '@/components/ui/PageIntro';
import { LegalIcon } from '@/components/ui/LegalIcon';
import { useCopy } from '@/components/providers/HomepageProvider';
import { updateCatalogParam } from '@/lib/catalog-navigation';
export function CaseCatalog({ records, showMocks = false }: { records: Case[]; showMocks?: boolean }) {
  const t=useCopy(), params=useSearchParams(), query=params.get('q')||'';
  const demo=showMocks&&!records.length;
  const filtered=records.filter(item=>`${item.title} ${item.card_title || ''} ${item.card_summary || ''} ${item.card_result || ''} ${item.client_problem.replace(/<[^>]*>/g,' ')} ${item.debt_amount} ${item.case_duration}`.toLocaleLowerCase('ru-RU').includes(query.trim().toLocaleLowerCase('ru-RU')));
  return <><PageIntro eyebrow={t('cases.eyebrow')} title={t('catalog.cases_title')} description={t('catalog.cases_description')} />
  <section className="p-section"><div className="p-container"><div className="p-catalog-toolbar"><label className="p-catalog-search"><span>{t('catalog.case_search')}</span><span className="p-catalog-input"><LegalIcon name="memo-search" size={22} /><input name="q" type="search" autoComplete="off" placeholder={t('catalog.case_placeholder')} value={query} onChange={e=>updateCatalogParam('q',e.target.value,true)} /></span></label></div>
  <div className="p-catalog-result">{!demo&&<p role="status">{t('catalog.found')}: {filtered.length}</p>}{query&&<button type="button" className="p-text-button" onClick={()=>updateCatalogParam('q','')}>{t('catalog.reset')}</button>}</div>
  {demo?<CaseMockGrid query={query}/>:filtered.length?<CaseGrid records={filtered}/>:<div className="p-catalog-empty"><LegalIcon name="folder-closed" size={32}/><h2>{records.length?t('catalog.no_results'):t('content.empty')}</h2><p>{t('catalog.try_filters')}</p></div>}
  </div></section></>;
}
