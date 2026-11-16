'use client';
import type { FAQ } from '@/lib/api';
import { useCopy } from '@/components/providers/HomepageProvider';
import { sanitizeHtml } from '@/lib/sanitize';

export function EmptyRecords() { const t = useCopy(); return <p className="p-empty">{t('content.empty')}</p>; }
export { CaseGrid } from './CaseGrid';
export { ReviewGrid } from './ReviewGrid';
export function FaqList({ records, demo = false }: { records: FAQ[]; demo?: boolean }) {
  const t = useCopy();
  if (!records.length) return <EmptyRecords />;
  return <>{demo && <p className="p-faq-demo-note">{t('faq.demo_notice')}</p>}<div className="p-faq-list">{records.map((item, i) => <details key={item.id} open={i === 0}><summary><span className="p-faq-question">{item.question}{demo && <span className="p-faq-demo-badge">{t('faq.demo_badge')}</span>}</span><span className="p-faq-plus" aria-hidden="true" /></summary><div className="p-faq-answer p-rich" dangerouslySetInnerHTML={{ __html: sanitizeHtml(item.answer) }} /></details>)}</div></>;
}
export { PostGrid } from './PostGrid';
