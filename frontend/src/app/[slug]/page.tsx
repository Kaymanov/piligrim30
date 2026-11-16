import { cache } from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getManagedPageSSR, getServicePageSSR } from '@/lib/server-api';
import { buildMetadata } from '@/lib/seo';
import { sanitizeHtml } from '@/lib/sanitize';
import { StaticSchema } from '@/components/seo/JsonLd';

const reserved = new Set(['api', 'admin', 'ckeditor5', 'static', 'media', 'images', 'preview', '_next',
  'icon', 'apple-icon', 'opengraph-image', 'twitter-image']);
const getContent = cache(async (slug: string) => {
  if (!/^[a-zA-Z0-9_-]+$/.test(slug) || reserved.has(slug)) notFound();
  const service = await getServicePageSSR(slug);
  if (service) return service;
  const content = await getManagedPageSSR(slug);
  if (!content) notFound();
  return { ...content, short_description: '' };
});

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const content = await getContent(slug);
  return buildMetadata('/' + slug, { title: content.title,
    description: content.short_description || undefined }, content);
}

export default async function ManagedLanding({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const content = await getContent(slug);
  return <>
    <StaticSchema path={'/' + slug} />
    <section className="p-section"><div className="p-container p-reading-content">
      <nav aria-label="Хлебные крошки"><Link href="/">Главная</Link></nav>
      <h1>{content.h1 || content.title}</h1>
      {content.short_description && <p>{content.short_description}</p>}
      <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(content.content) }} />
    </div></section>
  </>;
}
