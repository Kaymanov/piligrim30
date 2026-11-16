'use client';

import { useContacts, useCopy } from '@/components/providers/HomepageProvider';
import { LegalIcon } from '@/components/ui/LegalIcon';

function safeUrl(value?: string) {
  try { const url = new URL(value || ''); return url.protocol === 'https:' ? url.href : ''; } catch { return ''; }
}

export function ReviewPlatforms() {
  const contacts = useContacts();
  const t = useCopy();
  const platforms = [
    { label: t('reviews.yandex'), url: safeUrl(contacts.yandex_reviews_url) },
    { label: t('reviews.twogis'), url: safeUrl(contacts.twogis_reviews_url) },
  ];
  return <div className="p-review-platforms"><p>{t('reviews.platforms')}</p><div className="p-review-platform-links">{platforms.map(platform => {
    const content = <><LegalIcon name="location-pin-area" size={21} />{platform.label}<span aria-hidden="true">↗</span></>;
    return platform.url ? <a className="p-button p-button-outline" key={platform.label} href={platform.url} target="_blank" rel="noopener noreferrer">{content}</a> : <button type="button" className="p-button p-button-outline" key={platform.label} disabled title={t('reviews.link_pending')}>{content}</button>;
  })}</div></div>;
}
