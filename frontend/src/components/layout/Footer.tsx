'use client';
import { useState } from 'react';
import styles from "./Footer.module.css";
import Link from 'next/link';
import Image from 'next/image';
import { useHomepage, useContacts, useCopy } from '@/components/providers/HomepageProvider';
import { mediaUrl } from '@/lib/api';
import { homepageLink, onHomeNavigation } from '@/lib/navigation';
export function Footer() {
  const [open, setOpen] = useState<string[]>([]);
  const data = useHomepage(); const c = useContacts(); const t = useCopy();
  return <footer className={styles.footer}>
    <div className={styles.wrap}>
      <div className={styles.head}>
        <Link href="/" onNavigate={onHomeNavigation} className={styles.brand}>
          <Image src={mediaUrl(c.logo) || '/images/logo.webp'} alt="" width={44} height={60} />
          <span><strong>{c.site_name}</strong><small>{c.subtitle}</small></span>
        </Link>
        <a className={styles.phone} href={c.tel}>{c.phone}</a>
        {c.max_url && <a className={styles.max} href={c.max_url} target="_blank" rel="noopener noreferrer">{t('contact.max')}</a>}
        <a className={styles.top} href="#" aria-label="Вернуться наверх">↑</a>
      </div>
      <div className={styles.links}>
        <div className={styles.about}>
          <p>{t('brand.tagline')}</p>
          <a href={`mailto:${c.email}`}>{c.email}</a>
        </div>
        {['services', 'info', 'legal'].map(group => {
          const links = data?.navigation.filter(item => item.group === group);
          if (!links?.length) return null;
          return <div key={group} className={styles.group}>
            <h2>{t(`footer.${group}`)}</h2>
            <button type="button" aria-expanded={open.includes(group)} aria-controls={`footer-${group}`}
              onClick={() => setOpen(current => current.includes(group) ? current.filter(key => key !== group) : [...current, group])}>
              {t(`footer.${group}`)}<span aria-hidden="true" />
            </button>
            <div id={`footer-${group}`} className={styles.panel}><ul>{links.map(item =>
              <li key={item.href}><Link href={homepageLink(item.href)}>{item.label}</Link></li>)}</ul></div>
          </div>;
        })}
      </div>
      <div className={styles.bottom}>
        <p>{c.company_details || c.address}</p>
        <p>© {new Date().getFullYear()} {t('footer.copyright')}</p>
      </div>
    </div>
  </footer>;
}
