'use client';
import { useEffect, useState } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { LeadForm } from './LeadForm';
import { MODAL_EVENTS } from '@/lib/modal-events';
import { useCopy } from '@/components/providers/HomepageProvider';
import { LegalIcon } from '@/components/ui/LegalIcon';
export function CallbackModal() {
  const [open, setOpen] = useState(false);
  const t = useCopy();
  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener(MODAL_EVENTS.OPEN_CALLBACK, handler);
    return () => window.removeEventListener(MODAL_EVENTS.OPEN_CALLBACK, handler);
  }, []);
  return <Dialog open={open} onClose={() => setOpen(false)} title={t('callback.title')} className="p-lead-dialog" headingIcon={<span className="p-form-mark p-feature-icons"><span className="p-icon-well"><LegalIcon name="phone" size={24} /></span></span>}>{open && <LeadForm callback />}</Dialog>;
}
