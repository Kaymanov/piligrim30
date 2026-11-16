'use client';

import { useState, type CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { mediaUrl, type BlogPost } from '@/lib/api';
import { useCopy } from '@/components/providers/HomepageProvider';
import { LegalIcon } from '@/components/ui/LegalIcon';
import { Dialog } from '@/components/ui/Dialog';

export type MaterialCard = Pick<BlogPost, 'id' | 'title' | 'slug' | 'excerpt' | 'cover_image' | 'category_data' | 'published_at' | 'reading_time'> & { image_position?: string; is_news?: boolean };

function MaterialMeta({ item }: { item: MaterialCard }) {
  const t = useCopy();
  const date = item.published_at ? new Date(item.published_at) : null;
  return <div className="p-post-meta"><span className="p-post-category">{item.category_data?.name || t('posts.category')}</span>{date && Number.isFinite(date.getTime()) && <time dateTime={item.published_at}>{date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })}</time>}</div>;
}

export function PostGrid({ records, demo = false, catalog = false }: { records: MaterialCard[]; demo?: boolean; catalog?: boolean }) {
  const t = useCopy();
  const reduceMotion = useReducedMotion();
  const [selected, setSelected] = useState<MaterialCard | null>(null);
  if (!records.length) return <p className="p-empty">{t('content.empty')}</p>;
  return <>
    {demo && <p className="p-post-demo-note">{t('posts.demo_notice')}</p>}
    <div className={`p-post-grid${catalog ? ' p-post-catalog-grid' : ''}`}>
      {records.map((item, index) => <motion.div key={item.id} className={`p-post-entry${!catalog && index === 0 ? ' p-post-feature' : ''}`} style={!catalog && index === 0 ? { '--post-span': Math.max(1, records.length - 1) } as CSSProperties : undefined} initial={false}
        whileInView={reduceMotion ? undefined : { opacity: [0, 1], y: [14, 0] }} viewport={{ once: true, amount: .15 }} transition={{ duration: .5, delay: reduceMotion ? 0 : index * .06, ease: [.22, 1, .36, 1] }}>
        <article className="p-post-card">
          <div className="p-post-cover">{item.cover_image ? <Image src={mediaUrl(item.cover_image)!} alt="" fill sizes={catalog ? '(max-width: 719px) 100vw, (max-width: 1100px) 50vw, 33vw' : index === 0 ? '(max-width: 719px) 100vw, 50vw' : '(max-width: 719px) 100vw, (max-width: 1023px) 50vw, 160px'} style={{ objectPosition: item.image_position || '50% 50%' }} /> : <div className="p-post-cover-fallback p-feature-icons" aria-hidden="true"><span className="p-icon-well"><LegalIcon name="memo-check-list-pen" size={36} /></span></div>}{demo && <span className="p-post-demo-badge">{t('posts.demo_badge')}</span>}</div>
          <div className="p-post-body">
            <MaterialMeta item={item} />
            <h3>{demo ? <button type="button" className="p-post-title-action" onClick={() => setSelected(item)}>{item.title}</button> : <Link className="p-post-title-action" href={`/blog/${item.slug}`}>{item.title}</Link>}</h3>
            {item.excerpt && <p className="p-post-excerpt">{item.excerpt}</p>}
            <footer className="p-post-footer">{item.reading_time > 0 && <span className="p-post-reading"><LegalIcon name="clock" size={16} />{item.reading_time} {t('posts.minutes')}</span>}{demo ? <button type="button" className="p-post-read" aria-label={`${t('posts.demo_open')}: ${item.title}`} onClick={() => setSelected(item)}>{t('posts.demo_open')}<span aria-hidden="true">↗</span></button> : <Link className="p-post-read" href={`/blog/${item.slug}`}>{t('content.read')}<span aria-hidden="true">↗</span></Link>}</footer>
          </div>
        </article>
      </motion.div>)}
    </div>
    {demo && <Dialog open={selected !== null} onClose={() => setSelected(null)} title={selected?.title || t('posts.demo_badge')} className="p-post-demo-dialog">{selected && <><p className="p-post-demo-note">{t('posts.demo_preview')}</p>{selected.cover_image && <div className="p-post-demo-cover"><Image src={mediaUrl(selected.cover_image)!} alt="" fill sizes="560px" style={{ objectPosition: selected.image_position || '50% 50%' }} /></div>}<MaterialMeta item={selected} /><p>{selected.excerpt}</p></>}</Dialog>}
  </>;
}
