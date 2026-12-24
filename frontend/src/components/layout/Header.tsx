'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useId, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useHomepage, useContacts, useCopy } from '@/components/providers/HomepageProvider';
import { useTheme } from '@/components/providers/ThemeProvider';
import { LegalIcon } from '@/components/ui/LegalIcon';
import { openCallback, openChat } from '@/lib/modal-events';
import { mediaUrl } from '@/lib/api';
import { homepageLink, onHomeNavigation } from '@/lib/navigation';

function ThemeToggle({ withLabel = false }: { withLabel?: boolean }) {
  const theme = useTheme();
  const t = useCopy();
  const dark = theme.resolvedTheme === 'dark';
  return <button
    type="button"
    className={`p-theme-control ${withLabel ? 'p-button p-button-outline p-menu-theme' : 'p-icon-button p-theme-toggle'}`}
    aria-label={t('header.theme')}
    aria-pressed={dark}
    data-dark={dark}
    onClick={() => theme.setTheme(dark ? 'light' : 'dark')}
  >
    <span className="p-theme-icons" aria-hidden="true">
      <LegalIcon name="moon" className="p-theme-moon" />
      <LegalIcon name="sun" className="p-theme-sun" />
    </span>
    {withLabel && <span>{t('header.theme')}</span>}
  </button>;
}

export function Header() {
  const data = useHomepage(); const c = useContacts(); const t = useCopy();
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const reducedMotion = useReducedMotion();
  const menuTransition = { duration: reducedMotion ? 0 : .25, ease: [.22, 1, .36, 1] as const };
  const links = data?.navigation.filter(x => x.group === 'header').map(x => ({ ...x, href: homepageLink(x.href) })) || [];

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1200px)');
    const closeOnDesktop = () => { if (desktop.matches) setMenu(false); };
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, []);

  useEffect(() => {
    if (!menu) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const background = Array.from(document.querySelectorAll<HTMLElement>('main, footer, .p-mobile-bar'));
    const previousInert = background.map(element => element.inert);
    background.forEach(element => { element.inert = true; });
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenu(false);
        menuButton.current?.focus({ preventScroll: true });
      }
      if (event.key === 'Tab') {
        const controls = Array.from(header.current?.querySelectorAll<HTMLElement>('a[href], button:not(:disabled)') || [])
          .filter(element => element.getClientRects().length && getComputedStyle(element).visibility !== 'hidden');
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && (document.activeElement === first || !header.current?.contains(document.activeElement))) {
          event.preventDefault(); last?.focus();
        } else if (!event.shiftKey && (document.activeElement === last || !header.current?.contains(document.activeElement))) {
          event.preventDefault(); first?.focus();
        }
      }
    };
    const outside = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) setMenu(false);
    };
    document.addEventListener('keydown', escape);
    document.addEventListener('pointerdown', outside);
    return () => {
      document.body.style.overflow = overflow;
      background.forEach((element, index) => { element.inert = previousInert[index]; });
      document.removeEventListener('keydown', escape);
      document.removeEventListener('pointerdown', outside);
    };
  }, [menu]);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      // Hysteresis avoids flickering at the boundary; the outer height stays fixed.
      const y = window.scrollY;
      setScrolled(current => y > 64 ? true : y < 24 ? false : current);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return <>
    <a className="p-skip" href="#main-content">{t('skip')}</a>
    <header ref={header} role={menu ? 'dialog' : undefined} aria-modal={menu || undefined} aria-label={menu ? t('header.menu') : undefined} className={`p-header${scrolled ? ' p-header-scrolled' : ''}${menu ? ' p-header-menu-open' : ''}`}><div className="p-header-inner"><div className="p-header-row">
      <Link href="/" onNavigate={onHomeNavigation} className="p-brand" onClick={() => setMenu(false)}><Image src={mediaUrl(c.logo) || '/images/logo.webp'} alt="" width={34} height={48} priority /><span><strong>{c.site_name}</strong><small>{c.subtitle}</small></span></Link>
      <nav className="p-desktop-nav" aria-label={t('header.menu')}>{links.map(x => <Link key={x.href} href={x.href}>{x.label}</Link>)}</nav>
      <div className="p-header-actions"><ThemeToggle /><a className="p-header-phone" href={c.tel}>{c.phone}<small>{c.working_hours}</small></a><button type="button" className="p-button p-button-outline p-ai-button" onClick={() => { setMenu(false); openChat(); }}><LegalIcon name={t('header.ai_icon')} /><span className="p-ai-label">{t('header.ai')}</span></button><motion.button ref={menuButton} type="button" className="p-icon-button p-menu-toggle" onClick={() => setMenu(current => !current)} aria-label={t('header.menu')} aria-expanded={menu} aria-controls={menuId} tabIndex={0} whileTap={reducedMotion ? undefined : { scale: .9 }}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <motion.path initial={false} animate={{ d: menu ? 'M6 6L18 18' : 'M4 6L20 6' }} transition={menuTransition} />
          <motion.path d="M4 12L20 12" initial={false} animate={{ opacity: menu ? 0 : 1 }} transition={menuTransition} />
          <motion.path initial={false} animate={{ d: menu ? 'M6 18L18 6' : 'M4 18L20 18' }} transition={menuTransition} />
        </svg>
      </motion.button></div>
    </div>
      <motion.nav id={menuId} className="p-menu-panel" aria-label={t('header.menu')} aria-hidden={!menu} inert={!menu} initial={false} animate={{ height: menu ? 'auto' : 0, opacity: menu ? 1 : 0 }} transition={menuTransition}>
        <div className="p-menu-content"><div className="p-mobile-nav">{links.map(x => <Link key={x.href} href={x.href} onClick={() => setMenu(false)}>{x.label}</Link>)}</div><a className="p-menu-phone" href={c.tel}>{c.phone}</a><div className="p-menu-actions"><button type="button" className="p-button p-button-outline" onClick={() => { setMenu(false); openCallback(); }}><LegalIcon name="phone" />{t('callback.title')}</button><ThemeToggle withLabel /></div></div>
      </motion.nav>
    </div></header>
  </>;
}
