'use client';
import { useSearchParams } from 'next/navigation';
import type { BlogPost } from '@/lib/api';
import { PostGrid } from '@/components/home/PostGrid';
import { materialDesignExamples } from '@/components/home/PostMockGrid';
import { PageIntro } from '@/components/ui/PageIntro';
import { LegalIcon } from '@/components/ui/LegalIcon';
import { useCopy } from '@/components/providers/HomepageProvider';
import { updateCatalogParam } from '@/lib/catalog-navigation';

export default function BlogContent({ initialPosts, showMocks = false }: { initialPosts: BlogPost[]; showMocks?: boolean }) {
  const t = useCopy(); const params = useSearchParams();
  const query = params.get('q') || '', category = params.get('category') || '', type = params.get('type') || '', oldest = params.get('sort') === 'oldest';
  const demo = showMocks && !initialPosts.length;
  const records = demo ? materialDesignExamples : initialPosts;
  const categories = [...new Set(records.map(post => post.category_data?.name).filter((value): value is string => !!value))];
  const filtered = records.filter(post => (!query || `${post.title} ${post.excerpt}`.toLocaleLowerCase('ru-RU').includes(query.trim().toLocaleLowerCase('ru-RU')))
    && (!category || post.category_data?.name === category) && (!type || (type === 'news' ? post.is_news : !post.is_news)))
    .toSorted((a,b) => (oldest ? 1 : -1) * ((Date.parse(a.published_at) || 0) - (Date.parse(b.published_at) || 0)));
  function reset() { window.history.pushState(null, '', window.location.pathname); }
  return <><PageIntro eyebrow={t('posts.eyebrow')} title={t('catalog.blog_title')} description={t('catalog.blog_description')} />
    <section className="p-section"><div className="p-container">
      <div className="p-catalog-toolbar">
        <label className="p-catalog-search"><span>{t('catalog.article_search')}</span><span className="p-catalog-input"><LegalIcon name="memo-search" size={22} /><input name="q" type="search" autoComplete="off" placeholder={t('catalog.search_placeholder')} value={query} onChange={e => updateCatalogParam('q',e.target.value,true)} /></span></label>
        <div className="p-catalog-filters"><fieldset className="p-catalog-types"><legend>{t('catalog.type')}</legend><div>{[['','Все'],['articles','Статьи'],['news','Новости']].map(([value,label])=><button key={value} type="button" aria-pressed={type===value} onClick={()=>updateCatalogParam('type',value)}>{label}</button>)}</div></fieldset>
        <label className="p-catalog-sort"><span>{t('catalog.sort')}</span><select name="sort" value={oldest?'oldest':'newest'} onChange={e=>updateCatalogParam('sort',e.target.value==='oldest'?'oldest':'')}><option value="newest">Сначала новые</option><option value="oldest">Сначала старые</option></select></label></div>
        {!!categories.length && <div className="p-catalog-categories" role="group" aria-label={t('catalog.categories')}><button type="button" aria-pressed={!category} onClick={()=>updateCatalogParam('category','')}>Все темы</button>{categories.map(name=><button type="button" key={name} aria-pressed={category===name} onClick={()=>updateCatalogParam('category',name)}>{name}</button>)}</div>}
      </div>
      <div className="p-catalog-result"><p role="status">{demo?t('catalog.examples'):t('catalog.found')}: {filtered.length}</p>{(query||category||type||oldest)&&<button type="button" className="p-text-button" onClick={reset}>{t('catalog.reset')}</button>}</div>
      {filtered.length ? <PostGrid records={filtered} demo={demo} catalog /> : <div className="p-catalog-empty"><LegalIcon name="memo-search" size={32} /><h2>{records.length?t('catalog.no_results'):t('content.empty')}</h2><p>{t('catalog.try_filters')}</p>{!!records.length&&<button type="button" className="p-button p-button-outline" onClick={reset}>{t('catalog.reset')}</button>}</div>}
    </div></section></>;
}
