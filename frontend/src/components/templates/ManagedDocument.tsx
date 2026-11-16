import { getManagedPageSSR } from '@/lib/server-api';
import { sanitizeHtml } from '@/lib/sanitize';

export async function ManagedDocument({ slug, children }: { slug: string; children: React.ReactNode }) {
  const page = await getManagedPageSSR(slug);
  const content = sanitizeHtml(page?.content);
  if (!page || !content) return children;
  return <section className="p-section"><div className="p-container p-reading-content">
    <h1>{page.h1 || page.title}</h1>
    <div dangerouslySetInnerHTML={{ __html: content }} />
  </div></section>;
}
