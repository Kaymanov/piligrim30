'use client';

import Image from 'next/image';
import { useState } from 'react';
import { useContacts, useCopy } from '@/components/providers/HomepageProvider';
import { LegalIcon } from './LegalIcon';
import styles from './OfficeMap.module.css';

// A different constructor needs its own snapshot. Never show an outdated pin.
const snapshotId = '68c20cd9aa764315d0c340839e671ba34c919d34098b722c52b3ed605999242e';

export function LazyYandexMap({ constructorId, title }: { constructorId: string; title: string }) {
  const t = useCopy();
  const c = useContacts();
  const [loaded, setLoaded] = useState('');
  const [failed, setFailed] = useState(false);
  const links = [
    ['Яндекс Карты', c.yandex_reviews_url?.replace(/\/reviews\/?$/, '/')],
    ['2ГИС', c.twogis_reviews_url?.replace(/\/tab\/reviews\/?$/, '')],
  ] as const;
  const [street, office] = title.split(/,\s*(?=офис\s)/i);
  return <section className={styles.office}>
    <div className={styles.info}>
      <h2>Как нас найти</h2>
      <strong>{street}</strong>
      {office && <p>{office.replace(/^офис/i, 'Офис').replace(', ', ' · ')}</p>}
      <p>{c.working_hours?.split(/\r?\n/)[0]}</p>
      <nav aria-label="Открыть адрес на карте">
        {links.map(([label, url]) => url?.startsWith('https://') &&
          <a key={label} href={url} target="_blank" rel="noopener noreferrer">{label} <span aria-hidden="true">↗</span></a>)}
      </nav>
    </div>
    <div className={styles.map}>
      {loaded === constructorId
        ? <iframe title={title} src={`https://yandex.ru/map-widget/v1/?um=constructor%3A${constructorId}&source=constructor`} />
        : <button type="button" onClick={() => setLoaded(constructorId)} aria-label={`${t('contact.map')}: ${title}`}>
            {constructorId === snapshotId && !failed &&
              <Image src="/images/office-map.png" alt="" fill unoptimized onError={() => setFailed(true)} />}
            <span><LegalIcon name="location-pin-area" size={22} />{t('contact.map')}</span>
          </button>}
    </div>
  </section>;
}
