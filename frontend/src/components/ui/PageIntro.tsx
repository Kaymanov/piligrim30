'use client';
import Link from 'next/link';
import { useCopy } from '@/components/providers/HomepageProvider';
import { LegalIcon } from './LegalIcon';
import { openLeadModal } from '@/lib/modal-events';
export function PageIntro({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  const t = useCopy();
  return <section className="p-section p-page-hero p-section-tint"><div className="p-container"><nav className="p-breadcrumbs" aria-label="Хлебные крошки"><Link href="/">Главная</Link><span aria-hidden="true">/</span><span aria-current="page">{eyebrow}</span></nav><div className="p-page-hero-row"><div><p className="p-section-eyebrow">{eyebrow}</p><h1>{title}</h1><p>{description}</p></div><button type="button" className="p-button" onClick={() => openLeadModal()}><LegalIcon name="messages-text" size={21} />{t('form.title')}</button></div></div></section>;
}
