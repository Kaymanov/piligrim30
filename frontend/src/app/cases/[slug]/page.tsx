import Image from 'next/image';
import { notFound } from 'next/navigation';
import { buildMetadata } from '@/lib/seo';
import { CaseSchema, Breadcrumbs } from '@/components/seo/JsonLd';
import type { Metadata } from 'next';
import { LeadForm } from '@/components/forms/LeadForm';
import { getCaseBySlugSSR } from '@/lib/server-api';
import { sanitizeHtml } from '@/lib/sanitize';
import { mediaUrl } from '@/lib/api';
import { LegalIcon } from '@/components/ui/LegalIcon';
export const revalidate=60;
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{const {slug}=await params;const item=await getCaseBySlugSSR(slug);if(!item)notFound();return buildMetadata(`/cases/${slug}`,{title:item.title,description:''},item);}
export default async function CaseDetailPage({params}:{params:Promise<{slug:string}>}) {
  const {slug}=await params,item=await getCaseBySlugSSR(slug);if(!item)notFound();
  return <article className="p-section p-detail"><div className="p-container p-detail-width"><CaseSchema item={item}/><Breadcrumbs section="Кейсы" href="/cases" title={item.title} path={`/cases/${item.slug}`}/>
    <header className="p-detail-header"><p className="p-section-eyebrow">Практика кабинета</p><h1>{item.title}</h1></header>
    {item.cover_image&&<figure className="p-detail-cover p-detail-case-cover"><Image src={mediaUrl(item.cover_image)!} alt="" fill sizes="(max-width: 900px) 100vw, 900px" priority/></figure>}
    <dl className="p-detail-metrics"><div><dt><LegalIcon name="coins" size={21}/>Сумма долга</dt><dd>{item.debt_amount||'—'}</dd></div><div><dt><LegalIcon name="clock" size={21}/>Срок процедуры</dt><dd>{item.case_duration||'—'}</dd></div></dl>
    <div className="p-case-narrative">{item.client_problem&&<Section title="Ситуация клиента" html={item.client_problem}/>} {item.what_was_done&&<Section title="Что было сделано" html={item.what_was_done}/>} {item.result&&<Section title="Результат" html={item.result}/>} {item.lawyer_comment&&<section className="p-detail-comment"><h2>Комментарий юриста</h2><div className="p-reading-content" dangerouslySetInnerHTML={{__html:sanitizeHtml(item.lawyer_comment)}}/></section>}</div>
    {item.disclaimer&&<p className="p-detail-disclaimer">{item.disclaimer}</p>}
    <section className="p-detail-cta"><h2>Обсудим вашу ситуацию</h2><p>Оставьте заявку — юрист уточнит обстоятельства и возможные действия.</p><LeadForm/></section>
  </div></article>;
}
function Section({title,html}:{title:string;html:string}){return <section><h2>{title}</h2><div className="p-reading-content" dangerouslySetInnerHTML={{__html:sanitizeHtml(html)}}/></section>;}
