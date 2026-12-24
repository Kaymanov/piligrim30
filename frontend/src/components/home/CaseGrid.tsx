'use client';
import Image from 'next/image';
import Link from 'next/link';
import { mediaUrl, type Case } from '@/lib/api';
import { useCopy } from '@/components/providers/HomepageProvider';
import { sanitizeHtml } from '@/lib/sanitize';

// Keep complete monetary values together, including the currency symbol.
function caseTitle(title: string) {
  return title.split(/(\d[\d\s\u00a0\u202f]*[₽])/g).map((part, index) =>
    /\d.*₽/.test(part) ? <span className="p-case-money" key={index}>{part}</span> : part
  );
}

export function CaseGrid({ records }: { records: Case[] }) {
  const t = useCopy();
  if (!records.length) return <p className="p-empty">{t('content.empty')}</p>;
  return <div className="p-case-grid">{records.map(item => <article className="p-case-card" key={item.id}>
    {item.cover_image && <div className="p-case-cover"><Image src={mediaUrl(item.cover_image)!} alt="" fill sizes="(max-width: 719px) 100vw, (max-width: 1100px) 50vw, 33vw" /></div>}
    <h3><Link href={`/cases/${item.slug}`}>{caseTitle(item.card_title || item.title)}</Link></h3>
    {item.card_summary
      ? <p className="p-case-summary">{item.card_summary}</p>
      : item.client_problem && <div className="p-case-summary p-rich" dangerouslySetInnerHTML={{ __html: sanitizeHtml(item.client_problem) }} />}
    <dl className="p-case-data">
      <div><dt>{t('cases.debt')}</dt><dd>{item.debt_amount || '—'}</dd></div>
      <div><dt>{t('cases.duration')}</dt><dd>{item.case_duration || '—'}</dd></div>
    </dl>
    {item.card_result && <p className="p-case-outcome">
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22">
        <circle cx="11" cy="11" r="11" fill="currentColor" opacity=".12" />
        <path d="M6 11l3.5 3.5L16 8" stroke="currentColor" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {item.card_result}
    </p>}
    <Link className="p-button p-button-outline" href={`/cases/${item.slug}`} aria-label={`${t('content.case')}: ${item.card_title || item.title}`}>{t('content.case')}<span aria-hidden="true">↗</span></Link>
  </article>)}</div>;
}
