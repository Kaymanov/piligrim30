'use client';
import { useEffect, useId, useRef } from 'react';
import { useCopy } from '@/components/providers/HomepageProvider';
let locks = 0;
let previousOverflow = '';

export function Dialog({ open, onClose, title, children, className = '', headingIcon, subtitle }: {
  open: boolean; onClose: () => void; title: string; children: React.ReactNode; className?: string;
  headingIcon?: React.ReactNode; subtitle?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const t = useCopy();
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !open) return;
    const previous = document.activeElement as HTMLElement | null;
    if (locks++ === 0) { previousOverflow = document.body.style.overflow; document.body.style.overflow = 'hidden'; }
    if (!dialog.open) dialog.showModal();
    (dialog.querySelector('input:not([tabindex="-1"]), textarea, button') as HTMLElement | null)?.focus();
    return () => {
      dialog.close();
      if (--locks === 0) document.body.style.overflow = previousOverflow;
      previous?.focus();
    };
  }, [open]);
  return <dialog ref={ref} className={`p-dialog ${className}`} aria-labelledby={titleId} onCancel={e => { e.preventDefault(); onClose(); }}
    onClick={e => { if (e.target === e.currentTarget) { const r = e.currentTarget.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) onClose(); } }}>
    <div className="p-dialog-heading">{headingIcon || subtitle ? <div className="p-dialog-identity">{headingIcon}<div><h2 id={titleId}>{title}</h2>{subtitle && <p>{subtitle}</p>}</div></div> : <h2 id={titleId}>{title}</h2>}<button type="button" className="p-icon-button" onClick={onClose} aria-label={t('form.close')}>×</button></div>
    <div className="p-dialog-content">{children}</div>
  </dialog>;
}
