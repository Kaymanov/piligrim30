'use client';
import { ChatWidget } from '@/components/chat/ChatWidget';
import { CallbackModal } from '@/components/forms/CallbackModal';
import { LeadModal } from '@/components/forms/LeadModal';
// Event listeners mount with the shell so the first click is never lost.
export function DeferredWidgets() { return <><ChatWidget /><CallbackModal /><LeadModal /></>; }
