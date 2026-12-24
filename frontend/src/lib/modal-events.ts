/**
 * Global event-based system to trigger modals/widgets from anywhere.
 */

export const MODAL_EVENTS = {
  OPEN_CHAT: "modal:open-chat",
  OPEN_CALLBACK: "modal:open-callback",
  OPEN_LEAD: "modal:open-lead",
} as const;

export function openChat() {
  window.dispatchEvent(new CustomEvent(MODAL_EVENTS.OPEN_CHAT));
}

export function openCallback() {
  window.dispatchEvent(new CustomEvent(MODAL_EVENTS.OPEN_CALLBACK));
}

export type LeadModalOptions = { lawyer?: number; initialMessage?: string };

export function openLeadModal(options?: unknown) {
  // Some buttons use this function directly as their click handler.
  const detail: LeadModalOptions = {};
  if (options && typeof options === 'object') {
    if ('lawyer' in options && typeof options.lawyer === 'number') detail.lawyer = options.lawyer;
    if ('initialMessage' in options && typeof options.initialMessage === 'string') detail.initialMessage = options.initialMessage;
  }
  window.dispatchEvent(new CustomEvent(MODAL_EVENTS.OPEN_LEAD, { detail }));
}
