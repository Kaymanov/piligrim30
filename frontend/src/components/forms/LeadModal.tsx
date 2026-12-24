'use client';
import { useEffect, useState } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { LeadForm } from './LeadForm';
import { MODAL_EVENTS, type LeadModalOptions } from '@/lib/modal-events';
import { useCopy } from '@/components/providers/HomepageProvider';
import { LegalIcon } from '@/components/ui/LegalIcon';
export function LeadModal() {
  const [options, setOptions] = useState<LeadModalOptions | null>(null);
  const t = useCopy();
  useEffect(() => {
    const handler = (e: Event) => setOptions((e as CustomEvent<LeadModalOptions>).detail ?? {});
    window.addEventListener(MODAL_EVENTS.OPEN_LEAD, handler);
    return () => window.removeEventListener(MODAL_EVENTS.OPEN_LEAD, handler);
  }, []);
  return <Dialog open={options !== null} onClose={() => setOptions(null)} title={t('form.title')} subtitle={t('form.subtitle')} className="p-lead-dialog" headingIcon={<span className="p-form-mark p-feature-icons"><span className="p-icon-well"><LegalIcon name="memo-check-list-pen" size={24} /></span></span>}>
    {options && <LeadForm {...options} />}
  </Dialog>;
}
