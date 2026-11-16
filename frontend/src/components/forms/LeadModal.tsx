'use client';
import { useEffect, useState } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { LeadForm } from './LeadForm';
import { MODAL_EVENTS } from '@/lib/modal-events';
import { useCopy } from '@/components/providers/HomepageProvider';
import { LegalIcon } from '@/components/ui/LegalIcon';
export function LeadModal() {
  const [open, setOpen] = useState(false);
  const [lawyer, setLawyer] = useState<number>();
  const t = useCopy();
  useEffect(() => {
    const handler = (e: Event) => { setLawyer((e as CustomEvent<{lawyer?: number}>).detail?.lawyer); setOpen(true); };
    window.addEventListener(MODAL_EVENTS.OPEN_LEAD, handler);
    return () => window.removeEventListener(MODAL_EVENTS.OPEN_LEAD, handler);
  }, []);
  return <Dialog open={open} onClose={() => setOpen(false)} title={t('form.title')} subtitle={t('form.subtitle')} className="p-lead-dialog" headingIcon={<span className="p-form-mark p-feature-icons"><span className="p-icon-well"><LegalIcon name="memo-check-list-pen" size={24} /></span></span>}>{open && <LeadForm lawyer={lawyer} />}</Dialog>;
}
