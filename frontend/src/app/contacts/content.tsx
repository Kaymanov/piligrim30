'use client';
import { useHomepage, useContacts } from '@/components/providers/HomepageProvider';
import { ContactSection } from '@/components/home/Homepage';
export default function ContactsContent() {
  const data = useHomepage(); const c = useContacts();
  const section = data?.sections.find(x => x.kind === 'contacts');
  return section ? <><ContactSection section={section} standalone /><div className="p-container p-note" style={{ paddingBlock: 24 }}>{c.company_details}</div></> : <div className="p-container p-unavailable"><h1>Контакты</h1><a href={c.tel}>{c.phone}</a></div>;
}
