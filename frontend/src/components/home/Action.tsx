'use client';
import type { HomeAction } from '@/lib/homepage';
import { useContacts, useCopy } from '@/components/providers/HomepageProvider';
import { openChat, openLeadModal } from '@/lib/modal-events';
import { LegalIcon } from '@/components/ui/LegalIcon';
import { homepageLink } from '@/lib/navigation';

export function Action({ action, secondary = false, className = '', icon }: { action: HomeAction; secondary?: boolean; className?: string; icon?: string }) {
  const contacts = useContacts();
  const t = useCopy();
  if (!action.label || !action.action) return null;
  const cls = `p-button ${secondary ? 'p-button-outline' : ''} ${className}`;
  const iconName = icon ?? (action.action === 'max' ? 'max' : action.action === 'chat' ? 'ai-sparkle' : '');
  const glyph = iconName ? <LegalIcon name={iconName} /> : null;
  if (action.action === 'lead' || action.action === 'chat') return <button type="button" className={cls} onClick={action.action === 'chat' ? openChat : () => openLeadModal()}>{glyph}{action.label}</button>;
  const href = ({ phone: contacts.tel, email: `mailto:${contacts.email}`, max: contacts.max_url, quiz: '/#quiz', link: homepageLink(action.href) } as Record<string, string>)[action.action];
  if (!href || !/^(\/(?!\/)|https:\/\/|tel:|mailto:)/.test(href)) return <button type="button" className={cls} disabled title={t('contact.max_unavailable')}>{action.label}</button>;
  return <a className={cls} href={href} {...(href.startsWith('https://') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{glyph}{action.label}</a>;
}
