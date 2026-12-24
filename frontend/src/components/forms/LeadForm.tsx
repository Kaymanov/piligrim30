'use client';
import { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { getCSRFToken, submitLead, submitQuizLead, submitCallback, type LeadData } from '@/lib/api';
import { useCopy, useHomepage } from '@/components/providers/HomepageProvider';
import type { QuizResult } from '@/lib/homepage';
import { LegalIcon } from '@/components/ui/LegalIcon';
import { trackLeadSubmitted } from '@/lib/analytics';

export function LeadForm({ sourcePage, quiz, lawyer, initialMessage = '', callback = false }: { sourcePage?: string; quiz?: QuizResult; lawyer?: number; initialMessage?: string; callback?: boolean }) {
  const t = useCopy();
  const data = useHomepage();
  const id = useId();
  const ts = useRef(0);
  const interacted = useRef(false);
  const requestId = useRef<string | null>(null);
  const pending = useRef(false);
  const [state, setState] = useState<'form' | 'sending' | 'success'>('form');
  const [fields, setFields] = useState({ name: '', phone: '', message: initialMessage, consent: false, channel: 'phone', website: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  useEffect(() => { ts.current = Date.now(); getCSRFToken().catch(() => {}); }, []);
  const error = (key: string) => errors[key] ? <p className="p-field-error" id={`${id}-${key}-error`}>{errors[key]}</p> : null;
  const attrs = (key: string) => ({ id: `${id}-${key}`, 'aria-invalid': !!errors[key], 'aria-describedby': [errors[key] ? `${id}-${key}-error` : '', key === 'phone' && fields.channel === 'max' && !callback ? `${id}-max-phone-hint` : ''].filter(Boolean).join(' ') || undefined });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (pending.current || data?.version === 'draft') return;
    const invalid: Record<string, string> = {};
    const digits = fields.phone.replace(/\D/g, '');
    if (!/^(7|8)\d{10}$/.test(digits)) invalid.phone = t('form.phone_error');
    if (fields.name.trim() && fields.name.trim().length < 2) invalid.name = t('form.name_error');
    if (!fields.consent) invalid.consent = t('form.consent_error');
    setErrors(invalid);
    if (Object.keys(invalid).length) { document.getElementById(`${id}-${Object.keys(invalid)[0]}`)?.focus(); return; }
    pending.current = true;
    setState('sending');
    requestId.current ??= crypto.randomUUID();
    const payload: LeadData = {
      name: fields.name.trim() || undefined, phone: `+7${digits.slice(1)}`, message: fields.message,
      consent_accepted: fields.consent, source_page: window.location.href,
      contact_method: fields.channel as 'phone' | 'max',
      preferred_lawyer: lawyer, request_id: requestId.current, website: fields.website, _ts: ts.current, _hid: interacted.current ? '1' : '',
      ...(quiz ? { quiz_answers: quiz.answers, quiz_rules_version: typeof quiz.version === 'number' ? quiz.version : undefined } : {}),
    };
    const params = new URLSearchParams(window.location.search);
    for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const) if (params.get(key)) payload[key] = params.get(key)!;
    try {
      await (quiz ? submitQuizLead : callback ? submitCallback : submitLead)(payload);
      setState('success');
      trackLeadSubmitted(quiz ? 'quiz' : callback ? 'callback' : 'contact');
    } catch (err) {
      const nextErrors: Record<string, string> = { server: t('form.server_error') };
      if (err && typeof err === 'object' && 'data' in err) {
        const api = (err as { data: Record<string, unknown> | null }).data;
        const mapping: Record<string, string> = { name: 'name', phone: 'phone', consent_accepted: 'consent' };
        for (const [key, field] of Object.entries(mapping)) {
          const value = api?.[key];
          if (Array.isArray(value) && typeof value[0] === 'string') nextErrors[field] = value[0];
        }
      }
      setErrors(nextErrors);
      setState('form');
    } finally { pending.current = false; }
  }
  if (state === 'success') return <div className="p-form-success p-feature-icons" role="status"><span className="p-icon-well"><LegalIcon name="memo-list-shield" size={32} /></span><h3>{t('form.success_title')}</h3><p>{t('form.success_text')}</p></div>;
  const selectedLawyer = data?.team.find(x => x.id === lawyer);
  return <form className="p-form" noValidate onSubmit={submit} onPointerDown={() => { interacted.current = true; }} onKeyDown={() => { interacted.current = true; }} aria-busy={state === 'sending'} data-source={sourcePage}>
    {selectedLawyer && <p className="p-form-lawyer">{selectedLawyer.name} · {selectedLawyer.role}</p>}
    <div className="p-honeypot" aria-hidden="true"><label htmlFor={`${id}-website`}>Website</label><input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" value={fields.website} onChange={e => setFields({ ...fields, website: e.target.value })} /></div>
    <div className="p-form-row">
      <div className="p-form-field"><label htmlFor={`${id}-name`}>{t('form.name')} <span className="p-form-optional">{t('form.optional')}</span></label><input {...attrs('name')} name="name" autoComplete="name" placeholder={t('form.name_placeholder')} value={fields.name} maxLength={150} disabled={state === 'sending'} onChange={e => setFields({ ...fields, name: e.target.value })} />{error('name')}</div>
      <div className="p-form-field"><label htmlFor={`${id}-phone`}>{t('form.phone')} <span className="p-form-required" aria-hidden="true">*</span></label><input {...attrs('phone')} name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder={t('form.phone_placeholder')} value={fields.phone} maxLength={24} disabled={state === 'sending'} onChange={e => setFields({ ...fields, phone: e.target.value })} required />{error('phone')}</div>
    </div>
    <div className="p-form-field"><label htmlFor={`${id}-message`}>{t('form.message')} <span className="p-form-optional">{t('form.optional')}</span></label><textarea {...attrs('message')} name="message" autoComplete="off" rows={3} placeholder={t('form.message_placeholder')} value={fields.message} maxLength={2000} disabled={state === 'sending'} onChange={e => setFields({ ...fields, message: e.target.value })} /></div>
    {!callback && <fieldset className="p-channel" disabled={state === 'sending'}><legend>{t('form.channel')}</legend><div className="p-channel-options">{['phone', 'max'].map(channel => <label key={channel} className={fields.channel === channel ? 'selected' : ''}><input className="sr-only" type="radio" name={`${id}-channel`} value={channel} checked={fields.channel === channel} onChange={() => setFields({ ...fields, channel })} /><LegalIcon name={channel === 'phone' ? 'phone' : 'max'} size={21} />{t(channel === 'phone' ? 'form.call' : 'form.max')}</label>)}</div>{fields.channel === 'max' && <small id={`${id}-max-phone-hint`}>{t('form.max_phone_hint')}</small>}</fieldset>}
    <div><label className="p-consent" htmlFor={`${id}-consent`}><input {...attrs('consent')} name="consent_accepted" type="checkbox" checked={fields.consent} required disabled={state === 'sending'} onChange={e => setFields({ ...fields, consent: e.target.checked })} /><span>{t('form.consent')}</span></label>{error('consent')}</div>
    {errors.server && <p className="p-field-error" role="alert">{errors.server}</p>}
    <button className="p-button p-form-submit" type="submit" disabled={state === 'sending' || data?.version === 'draft'}>{state === 'sending' ? <span className="p-form-spinner" aria-hidden="true" /> : <LegalIcon name={quiz ? 'memo-share' : callback ? 'phone' : 'memo-check-circle'} size={21} />}{state === 'sending' ? t('form.submitting') : quiz ? t('quiz.send') : callback ? t('callback.submit') : t('form.submit')}</button>
    <p className="p-form-legal">{t('form.legal_before_consent')} <Link href="/personal-data-consent">{t('form.legal_consent')}</Link> {t('form.legal_before_privacy')} <Link href="/privacy-policy">{t('form.legal_privacy')}</Link>. {t('form.legal_calls')}</p>
  </form>;
}
