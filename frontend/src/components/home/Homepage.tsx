'use client';
import { Coverage } from './Coverage';
import { HomePosts } from './HomePosts';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useHomepage, useContacts, useCopy } from '@/components/providers/HomepageProvider';
import { LegalIcon } from '@/components/ui/LegalIcon';
import consultation from './Consultation.module.css';
import { LeadForm } from '@/components/forms/LeadForm';
import { LazyYandexMap } from '@/components/ui/LazyYandexMap';
import { Timeline } from './Timeline';
import { Action } from './Action';
import { HomeQuiz } from './Quiz';
import { CaseGrid } from './Records';
import { CaseMockGrid } from './CaseMockGrid';
import { ReviewMockGrid } from './ReviewMockGrid';
import { ReviewShowcase } from './ReviewShowcase';
import { FaqSection } from './FaqSection';
import { PostMockGrid } from './PostMockGrid';
import { mediaUrl, type Case, type Review } from '@/lib/api';
import type { HomeSection, HomeItem } from '@/lib/homepage';
import { openLeadModal } from '@/lib/modal-events';
import { homepageLink } from '@/lib/navigation';

function ItemIcon({ item, well = true }: { item: HomeItem; well?: boolean }) {
  const icon = item.image ? <Image src={mediaUrl(item.image)!} alt={item.image_alt || ''} width={28} height={28} /> : <LegalIcon name={item.icon} size={28} />;
  return well ? <span className="p-icon-well">{icon}</span> : icon;
}
function SectionHeading({ section }: { section: HomeSection }) {
  const t = useCopy();
  const eyebrow = ['problems', 'team', 'cases', 'reviews', 'posts'].includes(section.kind) ? t(`${section.kind}.eyebrow`) : '';
  return <header className={`p-section-heading${section.kind === 'team' ? ' p-team-heading' : ''}`}><div>{eyebrow && <p className="p-section-eyebrow">{eyebrow}</p>}<h2>{section.title}</h2>{section.kind !== 'team' && section.subtitle && <p>{section.subtitle}</p>}{section.image && !['hero', 'contacts', 'faq', 'debts', 'ai'].includes(section.kind) && <Image src={mediaUrl(section.image)!} alt={section.image_alt} width={400} height={220} className="p-side-image" />}</div>{!['problems', 'team'].includes(section.kind) && !(section.kind === 'reviews' && section.cta.action === 'link' && homepageLink(section.cta.href) === '/#reviews') && <Action action={section.cta} secondary icon={section.kind === 'cases' ? 'folder-closed' : section.kind === 'reviews' ? 'messages-text' : section.kind === 'posts' ? 'memo-check-list-pen' : undefined} />}</header>;
}
function TeamContactActions({ section }: { section: HomeSection }) {
  return <div className="p-actions p-team-contact-actions"><Action action={section.cta} secondary icon={section.cta.action === 'phone' ? 'phone' : undefined} /><Action action={section.secondary} icon={section.secondary.action === 'phone' ? 'phone' : undefined} /></div>;
}
function Hero({ s }: { s: HomeSection }) {
  const c = useContacts(); const t = useCopy();
  const personalNote = t('hero.personal_note');
  const actions = useRef<HTMLDivElement>(null);
  const [passedActions, setPassedActions] = useState(false);
  useEffect(() => {
    const buttons = actions.current;
    if (!buttons) return;
    const mobile = window.matchMedia('(max-width: 719px)');
    const update = () => {
      // The compact sticky header covers the top 68px of the viewport.
      setPassedActions(mobile.matches && buttons.getBoundingClientRect().bottom <= 68);
    };
    const resize = new ResizeObserver(update);
    resize.observe(buttons.parentElement ?? buttons);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
    return () => {
      resize.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);
  const [motionPaused, setMotionPaused] = useState(false);
  return <>
    <section id={s.key} className="p-hero" data-past-actions={passedActions}>
      {s.image && <link rel="preload" as="image" href={mediaUrl(s.image)!} media="(min-width: 720px)" fetchPriority="high" />}
      {c.new_year_decor && <div className="p-winter" aria-hidden="true"><span>❄</span><span>❄</span><span>❄</span><span>❄</span></div>}
      <div className="p-container p-hero-grid">
        <div className="p-hero-copy">
          <p className="p-hero-descriptor">{s.subtitle}</p>
          <h1>{s.title}</h1>
          <p className="p-hero-body">{s.body}</p>
          <div className="p-hero-offer">
            <div className="p-hero-offer-main">
              <div><span className="p-hero-offer-label">{t('hero.price_label')}</span><strong className="p-hero-price">{t('hero.price')}</strong></div>
              <p className="p-hero-price-condition">{t('hero.price_condition')}</p>
            </div>
            <p className="p-hero-installments"><LegalIcon name="calendar" size={20} />{t('hero.installments')}</p>
            <p className="p-hero-free-consultation"><LegalIcon name="messages-text" size={20} />{t('hero.free_consultation')}</p>
          </div>
          <div className="p-actions" ref={actions}><Action action={s.cta} /><Action action={s.secondary} secondary /></div>
          <ul className="p-hero-features p-feature-icons">{s.items.slice(0, 3).map((item, i) => <li key={i}><ItemIcon item={item} /><span>{item.title}</span></li>)}</ul>
          <p className="p-hero-notice">{s.footnote}</p>
        </div>
        <figure className="p-hero-photo" data-motion-paused={motionPaused}>
          {s.image && <>
            <picture>
              {s.image_mobile && <source media="(max-width: 640px)" srcSet={mediaUrl(s.image_mobile)!} />}
              <Image src={mediaUrl(s.image)!} alt={s.image_alt} width={1024} height={1280} loading="lazy" sizes="(max-width: 720px) 100vw, 48vw" style={{ objectPosition: s.image_position }} />
            </picture>
            <div className="p-hero-orbit" aria-hidden="true">
              <span className="p-hero-orbit-item p-hero-orbit-scales"><LegalIcon name="law-svgrepo-com" size={34} /></span>
              <span className="p-hero-orbit-item p-hero-orbit-gavel"><LegalIcon name="judging-law-svgrepo-com" size={30} /></span>
              <span className="p-hero-orbit-item p-hero-orbit-shield"><LegalIcon name="memo-list-shield" size={30} /></span>
            </div>
            <button type="button" className="p-hero-motion-toggle" onClick={() => setMotionPaused(paused => !paused)} aria-label={t(motionPaused ? 'hero.motion_play' : 'hero.motion_pause')}>
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d={motionPaused ? 'M4 2.5v11L13 8 4 2.5Z' : 'M4 3h3v10H4V3Zm5 0h3v10H9V3Z'} /></svg>
            </button>
          </>}
          <figcaption><strong>{s.side_title}</strong><span>{s.side_text}</span>{personalNote && <span className="p-hero-personal-note">{personalNote}</span>}</figcaption>
        </figure>
      </div>
    </section>
    <div className="p-contact-strip"><div className="p-container"><span><LegalIcon name="location-pin-area" />{c.address}</span><a href={c.tel}><LegalIcon name="phone" />{t('mobile.phone')}</a><Action action={{ label: t('contact.max'), action: 'max', href: '' }} secondary /></div></div>
    {s.items.length > 3 && <div className="p-benefits"><ul className="p-container p-feature-icons">{s.items.slice(3).map((item, i) => <li key={i}><ItemIcon item={item} well={false} /><span>{item.title}</span></li>)}</ul></div>}
  </>;
}
function Problems({ s }: { s: HomeSection }) {
  return <section id={s.key} className="p-section"><div className="p-container"><SectionHeading section={s} /><ul className="p-problem-grid p-feature-icons">{s.items.map((item, i) => <li key={i}><ItemIcon item={item} /><div><h3>{item.title}</h3>{item.text && <p>{item.text}</p>}</div></li>)}</ul><div className="p-support-strip"><div><strong>{s.side_title}</strong><span>{s.side_text}</span></div><Action action={s.cta} /></div></div></section>;
}
function Mortgage({ s }: { s: HomeSection }) {
  const conditions = s.body.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  const image = mediaUrl(s.image);
  return (
    <section id={s.key} aria-labelledby={`${s.key}-title`} className="p-section p-section-tint p-mortgage">
      <div className="p-container">
        <div className={`p-mortgage-intro${image ? ' p-mortgage-intro-photo' : ''}`}>
          <div className="p-mortgage-copy">
            <h2 id={`${s.key}-title`}>{s.title}</h2>
            {s.subtitle && <p>{s.subtitle}</p>}
            <Action action={s.cta} icon="messages-text" />
          </div>
          {image && <figure className="p-mortgage-photo">
            <picture>
              {image === '/images/mortgage-keys.webp' && <source
                srcSet="/images/mortgage-keys-400.webp 400w, /images/mortgage-keys-560.webp 560w, /images/mortgage-keys-800.webp 800w, /images/mortgage-keys.webp 1120w"
                sizes="(max-width: 760px) calc(100vw - 32px), (max-width: 1228px) 44vw, 514px"
              />}
              <Image src={image} alt={s.image_alt} fill style={{ objectPosition: s.image_position }} />
            </picture>
          </figure>}
        </div>
        <div className="p-mortgage-details">
          {!!conditions.length && <div className="p-mortgage-panel">
            <h3>Условия</h3>
            <ul className="p-mortgage-conditions">{conditions.map((line, i) => <li key={i}>{line}</li>)}</ul>
          </div>}
          {!!s.items.length && <div className="p-mortgage-panel">
            <h3>Что даёт соглашение</h3>
            <ul className="p-mortgage-benefits p-feature-icons">{s.items.map((item, i) => <li key={i}>
              <ItemIcon item={item} />
              <div><h4>{item.title}</h4>{item.text && <p>{item.text}</p>}</div>
            </li>)}</ul>
          </div>}
        </div>
        {s.footnote && <p className="p-mortgage-note">{s.footnote} <a className="p-link" href="https://www.consultant.ru/document/cons_doc_LAW_39331/774bd23faf3466a6e948f888b91268ca7470ea98/">Статья 213.10-1 закона № 127-ФЗ</a>.</p>}
      </div>
    </section>
  );
}
function Debts({ s }: { s: HomeSection }) {
  const t = useCopy();
  return (
    <section id={s.key} className="p-section p-section-tint">
      <div className="p-container">
        <header className="p-section-heading p-debt-heading"><div><p className="p-section-eyebrow">{t('debts.eyebrow')}</p><h2>{s.title}</h2>{s.body && <p>{s.body}</p>}</div></header>
        <div className={`p-debt-layout${s.image ? '' : ' p-debt-layout-no-image'}`}>
          {s.image && <figure className="p-debt-photo"><Image src={mediaUrl(s.image)!} alt={s.image_alt} fill sizes="(max-width: 900px) 100vw, 44vw" style={{ objectPosition: s.image_position }} /></figure>}
          <ul className="p-debt-list p-feature-icons">
            {s.items.map((item, i) => <li key={i}><ItemIcon item={item} /><div><h3>{item.title}</h3>{item.text && <p>{item.text}</p>}</div></li>)}
          </ul>
        </div>
        <div className="p-debt-footer"><p className="p-debt-note">{s.footnote}</p><Action action={s.cta} icon="messages-text" /></div>
      </div>
    </section>
  );
}
function Cases({ s, showMocks }: { s: HomeSection; showMocks: boolean }) {
  return <section id={s.key} className="p-section p-section-tint"><div className="p-container"><SectionHeading section={s} />{showMocks && !s.records?.length ? <CaseMockGrid /> : <CaseGrid records={((s.records || []) as Case[]).slice(0, 3)} />}{s.side_title && s.secondary.label && <div className="p-case-followup"><div className="p-case-followup-copy p-feature-icons"><span className="p-icon-well"><LegalIcon name="memo-search" size={24} /></span><div><strong>{s.side_title}</strong>{s.side_text && <p>{s.side_text}</p>}</div></div><Action action={s.secondary} secondary icon="messages-text" /></div>}</div></section>;
}
function Team({ s }: { s: HomeSection }) {
  const data = useHomepage(); const t = useCopy();
  return (
    <section id={s.key} className="p-section">
      <div className="p-container">
        <SectionHeading section={s} />
        <div className="p-team-grid">
          {data?.team.map(member => {
            const portrait = member.image && !member.image.includes('portrait-placeholder.svg') ? mediaUrl(member.image) : null;
            const initials = member.name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('');
            const specializations = [...new Set([member.specialization_one, member.specialization_two].filter(Boolean))];
            return (
              <article className="p-team-card" key={member.id}>
                <div className="p-team-visual">
                  {portrait ? (
                    <Image src={portrait} alt={member.image_alt || member.name} fill sizes="(max-width: 719px) 100vw, (max-width: 900px) 40vw, 33vw" style={{ objectPosition: member.image_position }} className="p-team-photo" />
                  ) : (
                    <div className="p-team-monogram" aria-hidden="true">
                      <span className="p-team-initials">{initials}</span>
                      <span className="p-team-emblem p-feature-icons"><span className="p-icon-well"><LegalIcon name="law-svgrepo-com" size={24} /></span></span>
                    </div>
                  )}
                </div>
                <div className="p-team-body">
                  <div className="p-team-intro">
                    <h3>{member.name}</h3>
                    <p className="p-team-role">{member.role}</p>
                    {specializations.length ? (
                      <ul className="p-team-practice">
                        {specializations.map(text => <li key={text}>{text}</li>)}
                      </ul>
                    ) : member.description && <p className="p-team-description">{member.description}</p>}
                  </div>
                  <dl className="p-team-details">
                    <div><dt>{t('team.experience')}</dt><dd>{member.is_demo ? t('team.pending_experience') : member.experience_text}</dd></div>
                    <div><dt>{t('team.education')}</dt><dd>{member.is_demo ? t('team.pending_education') : member.education}</dd></div>
                  </dl>
                  <button type="button" className="p-button p-button-outline" onClick={() => openLeadModal({ lawyer: member.id })}>{member.button_label}</button>
                </div>
              </article>
            );
          })}
        </div>
        <div className="p-support-strip p-team-support"><div className="p-team-support-copy p-feature-icons"><span className="p-icon-well"><LegalIcon name="users-group-simple-alt" size={28} /></span><strong>{s.side_title}</strong></div><TeamContactActions section={s} /></div>
      </div>
    </section>
  );
}
function AiBanner({ s }: { s: HomeSection }) {
  const t = useCopy();
  const reduceMotion = useReducedMotion();
  return (
    <section id={s.key} className="p-section p-ai-section">
      <div className="p-container">
        <motion.div className={`p-ai-panel${s.image ? '' : ' p-ai-panel-no-image'}`} initial={false}
          whileInView={reduceMotion ? undefined : { opacity: [0, 1], y: [16, 0] }}
          viewport={{ once: true, amount: .2 }} transition={{ duration: .55, ease: [.22, 1, .36, 1] }}>
          <div className="p-ai-copy">
            <p className="p-section-eyebrow">{t('ai.eyebrow')}</p>
            <h2>{s.title}</h2>
            {s.body && <p className="p-ai-body">{s.body}</p>}
            <Action action={s.cta} className="p-ai-chat-action" />
            {s.footnote && <p className="p-ai-note">{s.footnote}</p>}
          </div>
          {s.image && <figure className="p-ai-photo"><Image src={mediaUrl(s.image)!} alt={s.image_alt} fill sizes="(max-width: 719px) 100vw, (max-width: 900px) 44vw, 480px" style={{ objectPosition: s.image_position }} /></figure>}
        </motion.div>
      </div>
    </section>
  );
}
export function ContactSection({ section: s, standalone = false }: { section: HomeSection; standalone?: boolean }) {
  const c = useContacts(); const t = useCopy();
  const mapId = c.map_constructor_id && /^[a-zA-Z0-9_-]+$/.test(c.map_constructor_id) ? c.map_constructor_id : '';
  const map = <>
    {mapId && <LazyYandexMap constructorId={mapId} title={c.address} />}
    {c.route_url?.startsWith('https://') && <a className="p-link p-contact-route" href={c.route_url} target="_blank" rel="noopener noreferrer"><LegalIcon name="location-pin-area" size={21} />{t('contact.route')}</a>}
  </>;
  if (!standalone) {
    const defaultPhoto = s.image === '/images/team/oleg-contact-premium-phone.webp';
    return <section id={s.key} className={consultation.section}>
      <div className={consultation.wrap}>
        <div className={consultation.grid}>
          <div className={consultation.panel}>
            <h2>{s.side_title === 'Записаться на консультацию' ? 'Бесплатная консультация' : s.side_title || s.title}</h2>
            <p>{s.side_text}</p>
            <LeadForm />
          </div>
          <aside>
            {s.image && <div className={consultation.photo}><Image src={defaultPhoto ? '/images/oleg-faq.webp' : mediaUrl(s.image)!}
              alt={s.image_alt} fill sizes="(max-width:750px) 92vw, 460px"
              style={{ objectPosition: defaultPhoto ? '50% 10%' : s.image_position }} /></div>}
            <address>
              <a href={c.tel}><LegalIcon name="phone" size={21} />{c.phone}</a>
              <a href={`mailto:${c.email}`}><LegalIcon name="envelope" size={21} />{c.email}</a>
              <div><LegalIcon name="location-pin-area" size={21} />{c.address}</div>
              <div><LegalIcon name="calendar" size={21} />{c.working_hours}</div>
            </address>
          </aside>
        </div>
        {map}
      </div>
    </section>;
  }
  return <section id={s.key} className="p-section p-contact-section"><div className="p-container"><header className="p-section-heading"><div><p className="p-section-eyebrow">{t('contact.eyebrow')}</p><h1>{s.title}</h1><p>{s.subtitle}</p></div></header>
    <div className="p-contacts-grid">
      <div className="p-contact-details">
        {s.image && <figure className="p-contact-photo"><Image src={mediaUrl(s.image)!} alt={s.image_alt} fill sizes="(max-width: 900px) 100vw, 50vw" style={{ objectPosition: s.image_position }} /><figcaption><strong>{t('contact.person_name')}</strong><span>{t('contact.person_role')}</span></figcaption></figure>}
        <div className="p-contact-info"><a className="p-contact-phone p-feature-icons" href={c.tel}><span className="p-icon-well"><LegalIcon name="phone" size={24} /></span><span><small>{t('contact.phone')}</small>{c.phone}</span></a><Action action={{ label: t('contact.max'), action: 'max', href: '' }} secondary />
          <div className="p-contact-row p-feature-icons"><span className="p-icon-well"><LegalIcon name="envelope" size={22} /></span><div><span>{t('contact.email')}</span><a href={`mailto:${c.email}`}>{c.email}</a></div></div>
          <div className="p-contact-row p-feature-icons"><span className="p-icon-well"><LegalIcon name="location-pin-area" size={22} /></span><div><span>{t('contact.address')}</span><p>{c.address}</p></div></div>
          <div className="p-contact-row p-feature-icons"><span className="p-icon-well"><LegalIcon name="calendar" size={22} /></span><div><span>{t('contact.hours')}</span><p>{c.working_hours}</p></div></div>
        </div>
      </div>
      <div className="p-contact-form"><div className="p-contact-form-heading p-feature-icons"><span className="p-icon-well"><LegalIcon name="memo-check-list-pen" size={24} /></span><div><h3>{s.side_title}</h3><p>{s.side_text}</p></div></div><LeadForm /></div>
    </div>
    {map}
  </div></section>;
}
export function HomeSectionByKind({ kind }: { kind: string }) {
  const data = useHomepage();
  const section = data?.sections.find(s => s.kind === kind);
  return section ? renderSection(section) : null;
}
export function Homepage({ showCaseMocks = false, showReviewMocks = false, showFaqMocks = false, showPostMocks = false }: { showCaseMocks?: boolean; showReviewMocks?: boolean; showFaqMocks?: boolean; showPostMocks?: boolean }) {
  const data = useHomepage();
  if (!data) return <div className="p-container p-unavailable"><h1>Правовой Пилигрим</h1><p>Не удалось загрузить страницу. Обновите её или свяжитесь с кабинетом.</p><a className="p-button" href="tel:+79965057050">+7 (996) 505-70-50</a></div>;
  const sections = data.sections.map(section =>
    renderSection(section, showCaseMocks, showReviewMocks, showFaqMocks, showPostMocks)
  );
  const team = data.sections.findIndex(section => section.kind === 'team');
  const contacts = data.sections.findIndex(section => section.kind === 'contacts');
  const position = team >= 0 ? team + 1 : contacts >= 0 ? contacts : sections.length;
  sections.splice(position, 0, <Coverage key="nationwide-coverage" />);
  return <>{sections}</>;
}
function renderSection(s: HomeSection, showCaseMocks = false, showReviewMocks = false, showFaqMocks = false, showPostMocks = false) {
    switch (s.kind) {
      case 'hero': return <Hero key={s.key} s={s} />;
      case 'mortgage': return <Mortgage key={s.key} s={s} />;
      case 'problems': return <Problems key={s.key} s={s} />;
      case 'team': return <Team key={s.key} s={s} />;
      case 'debts': return <Debts key={s.key} s={s} />;
      case 'cases': return <Cases key={s.key} s={s} showMocks={showCaseMocks} />;
      case 'timeline': return <Timeline key={s.key} s={s} />;
      case 'quiz': return <HomeQuiz key={s.key} section={s} />;
      case 'contacts': return <ContactSection key={s.key} section={s} />;
      case 'faq': return <FaqSection key={s.key} s={s} showMocks={showFaqMocks} />;
      case 'ai': return <AiBanner key={s.key} s={s} />;
      case 'reviews': return <section key={s.key} id={s.key} className="p-section-tint">{showReviewMocks && !s.records?.length ? <div className="p-container p-section"><SectionHeading section={s} /><ReviewMockGrid /></div> : <ReviewShowcase title={s.title} records={(s.records || []) as Review[]} />}</section>;
      case 'posts': return showPostMocks && !s.records?.length ? <section key={s.key} id={s.key} className="p-section p-section-tint"><div className="p-container"><SectionHeading section={s} /><PostMockGrid /></div></section> : <HomePosts key={s.key} section={s} />;
      default: return null;
    }
}
