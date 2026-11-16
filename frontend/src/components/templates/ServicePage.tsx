'use client';

import Image from 'next/image';
import Link from 'next/link';
import { LeadForm } from '@/components/forms/LeadForm';
import { LegalIcon } from '@/components/ui/LegalIcon';
import { useCopy, useHomepage, useContacts } from '@/components/providers/HomepageProvider';
import { openLeadModal } from '@/lib/modal-events';
import { Action } from '@/components/home/Action';

export interface ServicePageProps {
  title: string; h1: string; description: string;
  whenNeeded?: string[]; steps?: { title: string; description: string }[];
  heroImage?: string; supportImage?: string; bankruptcy?: boolean; children?: React.ReactNode;
}

export function ServicePage({ title, h1, description, whenNeeded, steps, children,
  heroImage = '/images/debt-consultation.webp', supportImage = '/images/faq-consultation.webp', bankruptcy = false,
}: ServicePageProps) {
  const t = useCopy(); const c = useContacts(); const data = useHomepage();
  const notice = data?.sections.find(section => section.kind === 'hero')?.footnote;
  return <>
    <section className="p-section p-service-hero p-section-tint"><div className="p-container">
      <nav className="p-breadcrumbs" aria-label="Хлебные крошки"><Link href="/">Главная</Link><span aria-hidden="true">/</span><span aria-current="page">{title}</span></nav>
      <div className="p-service-hero-grid"><div><p className="p-section-eyebrow">{t('service.eyebrow')}</p><h1>{h1}</h1><p className="p-service-intro">{description}</p><div className="p-actions"><button type="button" className="p-button" onClick={() => openLeadModal()}><LegalIcon name="messages-text" size={21} />{t('form.title')}</button>{bankruptcy && <Link className="p-button p-button-outline" href="/#quiz">{t('service.quiz')}</Link>}</div>{bankruptcy && notice && <p className="p-service-notice">{notice}</p>}</div><figure className="p-service-hero-photo"><Image src={heroImage} alt="Юридическая консультация и разбор документов" width={1200} height={800} priority sizes="(max-width: 900px) 100vw, 48vw" /></figure></div>
    </div></section>
    {whenNeeded?.length ? <section className="p-section"><div className="p-container"><header className="p-section-heading"><div><p className="p-section-eyebrow">{t('service.situations_eyebrow')}</p><h2>{t('service.situations')}</h2></div></header><div className="p-service-situations"><figure className="p-service-support-photo"><Image src={supportImage} alt="Документы для индивидуального разбора ситуации" fill sizes="(max-width: 900px) 100vw, 42vw" /></figure><ul className="p-service-situation-list p-feature-icons">{whenNeeded.map(item => <li key={item}><span className="p-icon-well"><LegalIcon name="memo-check-circle" size={22} /></span><span>{item}</span></li>)}</ul></div></div></section> : null}
    {steps?.length ? <section className="p-section p-section-tint"><div className="p-container"><header className="p-section-heading"><div><p className="p-section-eyebrow">{t('timeline.eyebrow')}</p><h2>{t('service.steps')}</h2></div></header><ol className="p-service-step-grid">{steps.map((step, i) => <li key={step.title}><span className="p-service-step-number">{String(i + 1).padStart(2, '0')}</span><h3>{step.title}</h3><p>{step.description}</p></li>)}</ol><p className="p-service-note">{t('service.note')}</p></div></section> : null}
    {children && <div className="p-service-extra">{children}</div>}
    <section className="p-section"><div className="p-container"><div className="p-service-faq-link p-feature-icons"><span className="p-icon-well"><LegalIcon name="messages-text" size={26} /></span><div><h2>{t('service.questions')}</h2><p>{t('service.questions_text')}</p></div><Link className="p-button p-button-outline" href="/#faq">{t('content.all_questions')}</Link></div></div></section>
    <section className="p-section p-section-tint"><div className="p-container p-service-consultation"><div><p className="p-section-eyebrow">{t('contact.eyebrow')}</p><h2>{t('form.title')}</h2><p className="p-service-intro">{t('service.contact_text')}</p><a className="p-service-phone" href={c.tel}>{c.phone}</a><Action action={{ label:t('contact.max'), action:'max', href:'' }} secondary /></div><div className="p-contact-form"><LeadForm sourcePage={title} /></div></div></section>
  </>;
}
