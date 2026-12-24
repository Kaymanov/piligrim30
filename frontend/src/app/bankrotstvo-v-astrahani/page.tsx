import { cache } from 'react';
import { notFound } from 'next/navigation';
import { BankruptcyPage } from '@/components/templates/BankruptcyPage';
import { getManagedPageSSR } from '@/lib/server-api';
import { buildMetadata } from '@/lib/seo';

const slug = 'bankrotstvo-v-astrahani';
const getPage = cache(async () => {
  const page = await getManagedPageSSR(slug);
  if (!page) notFound();
  return page;
});

export async function generateMetadata() {
  const page = await getPage();
  return buildMetadata('/' + slug, { title: page.title }, page);
}

export default async function AstrakhanPage() {
  const page = await getPage();
  return <BankruptcyPage regional heading={page.h1 || page.title}
    title="Банкротство физлиц" content={page.content} />;
}
