import { ServicePage as Layout, type ServicePageProps } from './ServicePage';
import { getServicePageSSR } from '@/lib/server-api';
import { sanitizeHtml } from '@/lib/sanitize';
import { mediaUrl } from '@/lib/api';

// Published VPS content takes precedence. Missing records keep the approved
// design's initial copy; API failures remain visible instead of hiding edits.
export async function ServicePage({ slug, ...defaults }: ServicePageProps & { slug: string }) {
  const service = await getServicePageSSR(slug);
  const content = sanitizeHtml(service?.content);
  return <Layout {...defaults}
    title={service?.title || defaults.title}
    h1={service?.h1 || service?.title || defaults.h1}
    description={service?.short_description || defaults.description}
    heroImage={mediaUrl(service?.cover_image) || defaults.heroImage}
    whenNeeded={content ? undefined : defaults.whenNeeded}
    steps={content ? undefined : defaults.steps}>
    {content ? <section className="p-section"><div className="p-container p-reading-content" dangerouslySetInnerHTML={{ __html: content }} /></section> : defaults.children}
  </Layout>;
}
