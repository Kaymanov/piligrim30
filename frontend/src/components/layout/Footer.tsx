'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useHomepage, useContacts, useCopy } from '@/components/providers/HomepageProvider';
import { mediaUrl } from '@/lib/api';
import { homepageLink } from '@/lib/navigation';
export function Footer() {
  const data = useHomepage(); const c = useContacts(); const t = useCopy();
  return <footer className="p-footer"><div className="p-container"><div className="p-footer-grid"><div><Link href="/" className="p-brand"><Image src={mediaUrl(c.logo) || '/images/logo.webp'} alt="" width={34} height={48} /><span><strong>{c.site_name}</strong><small>{c.subtitle}</small></span></Link><p>{t('brand.tagline')}</p><a href={c.tel}>{c.phone}</a><a href={`mailto:${c.email}`}>{c.email}</a><p>{c.address}</p></div>{['services', 'info', 'legal'].map(group => <div key={group}><h2>{t(`footer.${group}`)}</h2><ul>{data?.navigation.filter(x => x.group === group).map(x => <li key={x.href}><Link href={homepageLink(x.href)}>{x.label}</Link></li>)}</ul></div>)}</div><div className="p-footer-bottom"><p>{c.company_details}</p><p>© {new Date().getFullYear()} {t('footer.copyright')}</p></div></div></footer>;
}
