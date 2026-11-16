'use client';
import Image from 'next/image';
import Link from 'next/link';
import { mediaUrl, type Case } from '@/lib/api';
import { useCopy } from '@/components/providers/HomepageProvider';
import { sanitizeHtml } from '@/lib/sanitize';
import { LegalIcon } from '@/components/ui/LegalIcon';
export function CaseGrid({ records }: { records: Case[] }) {
  const t = useCopy();
  if (!records.length) return <p className="p-empty">{t('content.empty')}</p>;
  return <div className="p-case-grid">{records.map(item => <article className="p-case-card" key={item.id}>
    {item.cover_image && <div className="p-case-cover"><Image src={mediaUrl(item.cover_image)!} alt="" fill sizes="(max-width: 719px) 100vw, 50vw" /></div>}
    <div className="p-case-meta"><LegalIcon name="judging-law-svgrepo-com" size={22} /><span>{t('cases.eyebrow')}</span></div>
    <h3><Link href={`/cases/${item.slug}`}>{item.title}</Link></h3>
    <dl className="p-case-data"><div><dt>{t('cases.debt')}</dt><dd>{item.debt_amount || '—'}</dd></div><div><dt>{t('cases.duration')}</dt><dd>{item.case_duration || '—'}</dd></div></dl>
    {item.client_problem && <div className="p-case-summary p-rich" dangerouslySetInnerHTML={{__html:sanitizeHtml(item.client_problem)}} />}
    <Link className="p-button p-button-outline" href={`/cases/${item.slug}`}>{t('content.case')}<span aria-hidden="true">↗</span></Link>
  </article>)}</div>;
}
