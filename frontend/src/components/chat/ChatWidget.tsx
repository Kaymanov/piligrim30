'use client';
import { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Dialog } from '@/components/ui/Dialog';
import { LegalIcon } from '@/components/ui/LegalIcon';
import { useCopy, useHomepage } from '@/components/providers/HomepageProvider';
import { MODAL_EVENTS, openLeadModal } from '@/lib/modal-events';
import { resetChat, streamChatMessage } from '@/lib/api';
interface Message { role: 'user' | 'assistant'; content: string }
export function ChatWidget() {
  const t = useCopy(); const page = useHomepage();
  const [open, setOpen] = useState(false); const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState(''); const [pending, setPending] = useState(false); const [resetting, setResetting] = useState(false); const [error, setError] = useState('');
  const lock = useRef(false); const historyLoaded = useRef(false); const feed = useRef<HTMLDivElement>(null); const followTail = useRef(true);
  useEffect(() => {
    const handler = () => {
      if (!historyLoaded.current) {
        try { const saved = JSON.parse(sessionStorage.getItem('piligrim-chat') || '[]'); if (Array.isArray(saved)) setMessages(saved.filter(x => x && ['user', 'assistant'].includes(x.role) && typeof x.content === 'string').slice(-30)); } catch {}
        historyLoaded.current = true;
      }
      followTail.current = true;
      setOpen(true);
    };
    window.addEventListener(MODAL_EVENTS.OPEN_CHAT, handler);
    return () => window.removeEventListener(MODAL_EVENTS.OPEN_CHAT, handler);
  }, []);
  useEffect(() => {
    if (open && followTail.current && feed.current) feed.current.scrollTop = feed.current.scrollHeight;
    if (messages.length && !pending) { try { sessionStorage.setItem('piligrim-chat', JSON.stringify(messages.slice(-30))); } catch {} }
  }, [messages, pending, open]);
  async function send(text: string) {
    if (lock.current || !text.trim() || page?.version === 'draft') return;
    lock.current = true; followTail.current = true; setPending(true); setInput(''); setError('');
    setMessages(prev => [...prev, { role: 'user', content: text.trim() }, { role: 'assistant', content: '' }]);
    let reply = ''; let context: Record<string, string> | undefined;
    try { context = JSON.parse(sessionStorage.getItem('quiz_context') || 'null') || undefined; } catch {}
    await streamChatMessage(text.trim(), context, chunk => {
      reply += chunk; setMessages(prev => [...prev.slice(0, -1), { role: 'assistant', content: reply }]);
    }, () => {}, () => { setError(t('chat.error')); if (!reply) setInput(text.trim()); });
    if (!reply) setMessages(prev => prev.slice(0, -1));
    setPending(false); lock.current = false;
  }
  async function reset() {
    if (lock.current || page?.version === 'draft') return;
    lock.current = true; setResetting(true);
    try { await resetChat(); setMessages([]); sessionStorage.removeItem('piligrim-chat'); setError(''); followTail.current = true; } catch { setError(t('chat.error')); }
    finally { lock.current = false; setResetting(false); }
  }
  const disabled = pending || resetting || page?.version === 'draft';
  return (
    <Dialog open={open} onClose={() => setOpen(false)} title={t('chat.title')} subtitle={t('chat.subtitle')}
      headingIcon={<span className="p-chat-avatar p-feature-icons"><span className="p-icon-well"><LegalIcon name="ai-sparkle" size={24} /></span></span>} className="p-chat-dialog">
      <div className="p-chat-feed" ref={feed} onScroll={e => { const el = e.currentTarget; followTail.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80; }}>
        <div className="p-chat-messages" role="log" aria-label={t('chat.history')} aria-live="polite" aria-busy={pending}>
          <div className="p-chat-message assistant"><span className="p-chat-author">{t('chat.title')}</span><p>{t('chat.welcome')}</p></div>
          {messages.map((m, i) => <div key={i} className={`p-chat-message p-rich ${m.role}`}><span className="p-chat-author">{t(m.role === 'user' ? 'chat.you' : 'chat.title')}</span>{m.content ? <ReactMarkdown skipHtml>{m.content}</ReactMarkdown> : <span className="p-chat-typing" aria-hidden="true"><i /><i /><i /></span>}</div>)}
        </div>
        {!messages.length && <div className="p-chat-starters"><p>{t('chat.suggestions')}</p><div className="p-chat-suggestions">{[1, 2, 3, 4].map(i => <button key={i} type="button" disabled={disabled} onClick={() => send(t(`chat.suggestion${i}`))}>{t(`chat.suggestion${i}`)}</button>)}</div></div>}
      </div>
      <div className="p-chat-footer">
        {pending && <p className="p-chat-status" role="status">{t('chat.thinking')}</p>}
        {error && <p className="p-field-error" role="alert">{error}</p>}
        <form className="p-chat-compose" onSubmit={e => { e.preventDefault(); send(input); }}>
          <label htmlFor="chat-question">{t('chat.question')}</label>
          <div className="p-chat-input-row"><textarea id="chat-question" name="question" autoComplete="off" placeholder={t('chat.placeholder')} value={input} maxLength={3000} rows={2} onChange={e => setInput(e.target.value)} disabled={disabled} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(input); } }} /><button type="submit" className="p-button p-chat-send" disabled={disabled || !input.trim()} aria-label={t('chat.send')}><LegalIcon name="angle-down-circle" size={24} /></button></div>
        </form>
        <div className="p-chat-toolbar"><button className="p-text-button" type="button" disabled={disabled || !messages.length} onClick={reset}>{resetting ? t('chat.resetting') : t('chat.reset')}</button><button className="p-text-button" type="button" onClick={() => { setOpen(false); openLeadModal(); }}><LegalIcon name="user-simple-alt" size={18} />{t('chat.consultation')}</button></div>
        <p className="p-chat-disclaimer">{t('chat.disclaimer')}</p>
      </div>
    </Dialog>
  );
}
