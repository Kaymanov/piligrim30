'use client';

import { useRef, useState } from 'react';
import { useContacts } from '@/components/providers/HomepageProvider';
import type { Review } from '@/lib/api';
import styles from './ReviewShowcase.module.css';

const date = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long', timeZone: 'UTC' });

export function ReviewShowcase({ title, records }: { title: string; records: Review[] }) {
  const contacts = useContacts();
  const [position, setPosition] = useState(0);
  const start = useRef<number | null>(null);
  const count = records.length;
  const index = count ? position % count : 0;
  const move = (step: number) => setPosition(i => (i + count + step) % count);
  const platforms = [
    ['Яндекс Карты', contacts.yandex_reviews_url],
    ['2ГИС', contacts.twogis_reviews_url],
  ] as const;

  return <div className={styles.wrap}>
    <header>
      <h2>{title}</h2>
      <nav aria-label="Отзывы на картах">
        {platforms.map(([label, url]) => url?.startsWith('https://') &&
          <a key={label} href={url} target="_blank" rel="noopener noreferrer">{label} ↗</a>)}
      </nav>
    </header>
    {count > 0 && <div className={styles.list} aria-live="polite"
      onTouchStart={e => { start.current = e.touches[0].clientX; }}
      onTouchCancel={() => { start.current = null; }}
      onTouchEnd={e => {
        if (start.current === null) return;
        const delta = start.current - e.changedTouches[0].clientX;
        start.current = null;
        if (Math.abs(delta) > 50) move(Math.sign(delta));
      }}>
      {records.slice(0, 3).map((_, offset) => {
        const item = records[(index + offset) % count];
        const rating = Math.min(5, Math.max(0, item.rating));
        const source = item.source === '2ГИС' ? 'Все отзывы в 2ГИС' :
          item.source?.startsWith('Яндекс') ? 'Все отзывы на Яндексе' : item.source || 'Источник';
        return <article key={item.id}>
          <i aria-hidden="true">“</i>
          <b>{item.author_name}</b>
          {item.created_at && <time dateTime={item.created_at}>{date.format(new Date(item.created_at))}</time>}
          <strong role="img" aria-label={rating + ' из 5'}>{'★'.repeat(rating)}<span>{'★'.repeat(5 - rating)}</span></strong>
          <blockquote>{item.text}</blockquote>
          {item.source_url?.startsWith('https://') &&
            <a href={item.source_url} target="_blank" rel="noopener noreferrer">{source} ↗</a>}
        </article>;
      })}
    </div>}
    {count > 1 && <footer>
      <div>{String(index + 1).padStart(2, '0')} / {count}</div>
      <nav aria-label="Листать отзывы">
        <button type="button" aria-label="Предыдущий отзыв" onClick={() => move(-1)}>←</button>
        <button type="button" aria-label="Следующий отзыв" onClick={() => move(1)}>→</button>
      </nav>
    </footer>}
  </div>;
}
