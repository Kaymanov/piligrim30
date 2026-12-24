'use client';

import Image from 'next/image';
import { useState } from 'react';
import { mediaUrl, type FAQ } from '@/lib/api';
import type { HomeSection } from '@/lib/homepage';
import { sanitizeHtml } from '@/lib/sanitize';
import { Action } from './Action';
import { FaqMockList } from './FaqMockList';
import styles from './FaqSection.module.css';

function category(item: FAQ) {
  switch (item.category) {
    case 'Стоимость':
    case 'Общие вопросы': return 'Процедура';
    case 'Последствия': return 'После банкротства';
    default: return item.category || 'Процедура';
  }
}

function groups(records: FAQ[]) {
  const tabs = new Map<string, FAQ[]>();
  // Prioritize topics independently of database IDs and the admin sort order.
  const featured = [/стоимост|сколько стоит/i, /сколько длится|срок/i, /жиль|квартир/i, /всех долгов/i, /последств/i];
  const popular = new Set<FAQ>();
  for (const match of featured) {
    const item = records.find(r => match.test(r.question));
    if (item) popular.add(item);
  }
  if (popular.size) tabs.set('Популярные', [...popular]);
  if (records.some(item => category(item) === 'Имущество')) tabs.set('Имущество', []);
  for (const item of records) {
    const key = category(item);
    if (!tabs.has(key)) tabs.set(key, []);
    tabs.get(key)!.push(item);
  }
  return tabs;
}

export function FaqSection({ s, showMocks = false }: { s: HomeSection; showMocks?: boolean }) {
  const [selected, select] = useState('');
  const [expanded, setExpanded] = useState<number | null>(0);
  const tabs = groups((s.records || []) as FAQ[]);
  const active = tabs.has(selected) ? selected : [...tabs.keys()][0];
  const original = s.image === '/images/faq-consultation.webp';
  return <section id={s.key} className={styles.wrap}>
    <h2>{s.title}</h2>
    <div className={styles.layout}>
      <div>
        {showMocks && !tabs.size && <FaqMockList />}
        {tabs.size > 1 && <nav aria-label="Темы вопросов">
          {[...tabs.keys()].map(label => <button key={label} type="button" aria-pressed={label === active}
            onClick={() => { if (label !== active) { select(label); setExpanded(0); } }}>{label}</button>)}
        </nav>}
        <div key={active} className={styles.list}>
          {tabs.get(active)?.map((item, index) =>
            <div key={item.id}>
              <button type="button" aria-expanded={expanded === index}
                aria-controls={`${s.key}-answer-${item.id}`}
                onClick={() => setExpanded(current => current === index ? null : index)}>
                {item.question}<span aria-hidden="true" />
              </button>
              <div id={`${s.key}-answer-${item.id}`} className={styles.answer} inert={expanded !== index}>
                <div><div className="p-rich" dangerouslySetInnerHTML={{ __html: sanitizeHtml(item.answer) }} /></div>
              </div>
            </div>)}
        </div>
      </div>
      <aside>
        {s.image && <Image src={original ? '/images/oleg-faq.webp' : mediaUrl(s.image)!}
          alt={original ? 'Юрист консультирует по телефону' : s.image_alt}
          width={800} height={1000} sizes="(max-width: 649px) 90vw, 410px"
          style={{ objectPosition: original ? '50% 10%' : s.image_position }} />}
        <div className={styles.help}>
          <h3>{s.side_title}</h3>
          {s.side_text && <p>{s.side_text}</p>}
          <div className={styles.actions}>
            <Action action={s.cta} icon={s.cta.action === 'phone' ? 'phone' : undefined} />
            <Action action={s.secondary} secondary />
          </div>
        </div>
      </aside>
    </div>
  </section>;
}
