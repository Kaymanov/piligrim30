'use client';

import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { motion } from 'framer-motion';
import type { Review } from '@/lib/api';
import { useCopy } from '@/components/providers/HomepageProvider';
import { Dialog } from '@/components/ui/Dialog';
import { LegalIcon } from '@/components/ui/LegalIcon';

const PREVIEW_LENGTH = 240;
const AUTOPLAY_DELAY = 7000;
const MOTION_QUERY = '(prefers-reduced-motion: reduce)';
// Firefox otherwise restores disabled states from the previous page load before
// React hydrates. Spread this Firefox attribute because React's button typings
// omit it; the initial disabled values must come from the component instead.
const buttonStateAttributes = { autoComplete: 'off' };
function subscribeMotion(callback: () => void) {
  const media = window.matchMedia(MOTION_QUERY);
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
}
function motionSnapshot() { return window.matchMedia(MOTION_QUERY).matches; }
function serverMotionSnapshot() { return false; }
function scrollBehavior(): ScrollBehavior {
  return motionSnapshot() ? 'instant' : 'smooth';
}
function scrollReview(el: HTMLElement, direction: -1 | 1, wrap = false) {
  const slide = el.querySelector<HTMLElement>('.p-review-entry');
  const track = el.firstElementChild;
  if (!slide || !track) return;
  if (wrap && el.scrollWidth - el.clientWidth - el.scrollLeft < 3) {
    el.scrollTo({ left: 0, behavior: scrollBehavior() });
    return;
  }
  const distance = slide.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || '0');
  el.scrollBy({ left: direction * distance, behavior: scrollBehavior() });
}

function Rating({ value }: { value: number }) {
  const t = useCopy();
  const rating = Math.max(0, Math.min(5, Number.isFinite(value) ? value : 0));
  return <div className="p-review-rating" role="img" aria-label={`${t('reviews.rating')}: ${rating} ${t('reviews.out_of')} 5`}>
    <span aria-hidden="true" className="p-review-stars">{Array.from({ length: 5 }, (_, i) => <svg key={i} viewBox="0 0 24 24" width="18" height="18" fill={i < rating ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5"><path d="m12 3 2.78 5.64L21 9.54l-4.5 4.39 1.06 6.2L12 17.2l-5.56 2.93 1.06-6.2L3 9.54l6.22-.9Z" /></svg>)}</span>
    <span className="p-review-score" aria-hidden="true">{rating.toLocaleString('ru-RU', { minimumFractionDigits: 1 })}</span>
  </div>;
}

function ReviewAuthor({ item }: { item: Review }) {
  const initials = item.author_name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('');
  const date = item.created_at ? new Date(item.created_at) : null;
  return <div className="p-review-author"><span className="p-review-avatar" aria-hidden="true">{initials}</span><div><h3>{item.author_name}</h3>{date && Number.isFinite(date.getTime()) && <time dateTime={item.created_at}>{date.toLocaleDateString('ru-RU', { year: 'numeric', month: 'long', timeZone: 'UTC' })}</time>}</div></div>;
}

function excerpt(text: string) {
  if (text.length <= PREVIEW_LENGTH) return text;
  const part = text.slice(0, PREVIEW_LENGTH);
  const space = part.lastIndexOf(' ');
  return `${part.slice(0, space > PREVIEW_LENGTH - 50 ? space : part.length).trimEnd()}…`;
}

export function ReviewGrid({ records, demo = false, carousel = false }: { records: Review[]; demo?: boolean; carousel?: boolean }) {
  const t = useCopy();
  const reduceMotion = useSyncExternalStore(subscribeMotion, motionSnapshot, serverMotionSnapshot);
  const [selected, setSelected] = useState<Review | null>(null);
  const [autoplay, setAutoplay] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focusPaused, setFocusPaused] = useState(false);
  const autoEnabled = autoplay && !reduceMotion;
  const viewport = useRef<HTMLDivElement>(null);
  const carouselId = useId();
  const [position, setPosition] = useState({ first: 1, last: 1, prev: false, next: false });
  useEffect(() => {
    const el = viewport.current;
    if (!carousel || !el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const bounds = el.getBoundingClientRect();
      const slides = [...el.querySelectorAll<HTMLElement>('.p-review-entry')];
      const visible = slides.flatMap((slide, index) => {
        const r = slide.getBoundingClientRect();
        return r.left + r.width / 2 >= bounds.left && r.left + r.width / 2 <= bounds.right ? [index + 1] : [];
      });
      const next = { first: visible[0] || 1, last: visible.at(-1) || 1, prev: el.scrollLeft > 2, next: el.scrollWidth - el.clientWidth - el.scrollLeft > 2 };
      setPosition(old => old.first === next.first && old.last === next.last && old.prev === next.prev && old.next === next.next ? old : next);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const observer = new ResizeObserver(schedule);
    observer.observe(el);
    el.addEventListener('scroll', schedule, { passive: true });
    schedule();
    return () => { observer.disconnect(); el.removeEventListener('scroll', schedule); cancelAnimationFrame(frame); };
  }, [carousel, records.length]);
  useEffect(() => {
    const el = viewport.current;
    if (!carousel || !el || !autoEnabled || hovered || focusPaused || selected) return;
    let visible = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const schedule = () => {
      clearTimeout(timer);
      if (!visible || document.hidden || el.scrollWidth <= el.clientWidth + 2) return;
      timer = setTimeout(() => {
        if (!document.querySelector('dialog[open]')) scrollReview(el, 1, true);
        schedule();
      }, AUTOPLAY_DELAY);
    };
    const observer = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting && entries[0].intersectionRatio >= .35;
      schedule();
    }, { threshold: [0, .35] });
    const resize = new ResizeObserver(schedule);
    observer.observe(el);
    resize.observe(el);
    el.addEventListener('scroll', schedule, { passive: true });
    document.addEventListener('visibilitychange', schedule);
    return () => { clearTimeout(timer); observer.disconnect(); resize.disconnect(); el.removeEventListener('scroll', schedule); document.removeEventListener('visibilitychange', schedule); };
  }, [carousel, records.length, autoEnabled, hovered, focusPaused, selected]);
  function move(direction: -1 | 1) {
    setAutoplay(false);
    const el = viewport.current;
    if (el) scrollReview(el, direction);
  }
  if (!records.length) return <p className="p-empty">{t('content.empty')}</p>;
  return <>
    {demo && <p className="p-review-demo-note">{t('reviews.demo_notice')}</p>}
    <div className={carousel ? 'p-review-carousel' : undefined}
      onPointerEnter={e => { if (e.pointerType === 'mouse') setHovered(true); }} onPointerLeave={() => setHovered(false)}
      onFocusCapture={e => { setFocusPaused(true); if (!(e.target as HTMLElement).closest('.p-review-autoplay')) setAutoplay(false); }}
      onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocusPaused(false); }}>
    <div className={carousel ? 'p-review-carousel-viewport' : undefined} ref={viewport} id={carouselId}
      role={carousel ? 'region' : undefined} aria-label={carousel ? t('reviews.carousel') : undefined} aria-describedby={carousel ? `${carouselId}-hint` : undefined} tabIndex={carousel ? 0 : undefined}
      onPointerDown={() => setAutoplay(false)} onWheel={e => { if (e.deltaX) setAutoplay(false); }}
      onKeyDown={e => {
        if (!carousel || e.target !== e.currentTarget) return;
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); move(e.key === 'ArrowRight' ? 1 : -1); }
        if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); setAutoplay(false); viewport.current?.scrollTo({ left: e.key === 'Home' ? 0 : viewport.current.scrollWidth, behavior: scrollBehavior() }); }
      }}>
    <div className={`p-review-grid${carousel ? ' p-review-carousel-track' : ''}`}>
      {records.map((item, index) => <motion.div className="p-review-entry" key={item.id} initial={false}
        whileInView={reduceMotion ? undefined : { opacity: [0, 1], y: [14, 0] }} viewport={{ once: true, amount: .15 }}
        transition={{ duration: .5, delay: reduceMotion ? 0 : index % 3 * .06, ease: [.22, 1, .36, 1] }}>
        <article className="p-review-card">
          <header><ReviewAuthor item={item} />{demo && <span className="p-review-demo-badge">{t('reviews.demo_badge')}</span>}</header>
          <Rating value={item.rating} />
          <blockquote>{excerpt(item.text)}</blockquote>
          <footer className="p-review-card-footer">
            {item.text.length > PREVIEW_LENGTH && <button type="button" className="p-text-button p-review-read" aria-label={`${t('reviews.read')}: ${item.author_name}`} onClick={() => setSelected(item)}>{t('reviews.read')}</button>}
            {demo ? <span className="p-review-source"><LegalIcon name="message-text" size={18} />{t('reviews.demo_source')}</span> : item.source_url?.startsWith('https://') ? <a className="p-review-source p-link" href={item.source_url} rel="noopener noreferrer" target="_blank"><LegalIcon name="message-text" size={18} />{item.source || t('content.source')}<span aria-hidden="true">↗</span></a> : item.source && <span className="p-review-source"><LegalIcon name="message-text" size={18} />{item.source}</span>}
          </footer>
        </article>
      </motion.div>)}
    </div>
    </div>
    {carousel && <>
      <p className="sr-only" id={`${carouselId}-hint`}>{t('reviews.carousel_hint')}</p>
      <div className="p-review-controls"><span className="p-review-position" aria-live={autoEnabled ? 'off' : 'polite'} aria-atomic="true">{position.first === position.last ? position.first : `${position.first}–${position.last}`} {t('reviews.out_of')} {records.length}</span><div><button {...buttonStateAttributes} type="button" className="p-review-autoplay" aria-label={t(autoEnabled ? 'reviews.pause' : 'reviews.play')} aria-controls={carouselId} disabled={reduceMotion} title={reduceMotion ? t('reviews.motion_disabled') : undefined} onClick={() => { setAutoplay(value => !value); setFocusPaused(false); }}><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">{autoEnabled ? <><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></> : <path d="M8 5 19 12 8 19Z" />}</svg><span>{t(autoEnabled ? 'reviews.pause_label' : 'reviews.play_label')}</span></button><button {...buttonStateAttributes} type="button" className="p-review-arrow p-review-prev" aria-label={t('reviews.previous')} aria-controls={carouselId} disabled={!position.prev} onClick={() => move(-1)}><LegalIcon name="angle-down-circle" size={24} /></button><button {...buttonStateAttributes} type="button" className="p-review-arrow p-review-next" aria-label={t('reviews.next')} aria-controls={carouselId} disabled={!position.next} onClick={() => move(1)}><LegalIcon name="angle-down-circle" size={24} /></button></div></div>
    </>}
    </div>
    <Dialog open={selected !== null} onClose={() => setSelected(null)} title={`${t('reviews.dialog_title')}${selected ? `: ${selected.author_name}` : ''}`} className="p-review-detail-dialog">
      {selected && <>{demo && <p className="p-review-demo-note">{t('reviews.demo_notice')}</p>}<ReviewAuthor item={selected} /><Rating value={selected.rating} /><blockquote>{selected.text}</blockquote>{!demo && selected.source_url?.startsWith('https://') && <a className="p-review-source p-link" href={selected.source_url} rel="noopener noreferrer" target="_blank"><LegalIcon name="message-text" size={18} />{selected.source || t('content.source')}<span aria-hidden="true">↗</span></a>}</>}
    </Dialog>
  </>;
}
