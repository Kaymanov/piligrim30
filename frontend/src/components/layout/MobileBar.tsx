'use client';
import { useContacts, useCopy } from '@/components/providers/HomepageProvider';
import { LegalIcon } from '@/components/ui/LegalIcon';
import { openLeadModal } from '@/lib/modal-events';
export function MobileBar() {
  const c = useContacts(); const t = useCopy();
  return <nav className="p-mobile-bar" aria-label={t('contact.phone')}><a href={c.tel}><LegalIcon name={t('mobile.phone_icon')} />{t('mobile.phone')}</a>{c.max_url ? <a href={c.max_url} target="_blank" rel="noopener noreferrer"><LegalIcon name={t('mobile.max_icon')} />{t('mobile.max')}</a> : <button type="button" disabled title={t('contact.max_unavailable')}><LegalIcon name={t('mobile.max_icon')} />{t('mobile.max')}</button>}<button type="button" className="p-mobile-primary" onClick={() => openLeadModal()}>{t('mobile.consultation')}</button></nav>;
}
