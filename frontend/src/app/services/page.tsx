import { StaticSchema } from "@/components/seo/JsonLd";
import Content from "./content";
import { staticMetadata } from "@/lib/seo";
import { getServicePageSSR } from '@/lib/server-api';
import { ServicePage } from '@/components/templates/ServicePage';
import { sanitizeHtml } from '@/lib/sanitize';

export const generateMetadata = staticMetadata("/services", { title: "Юридические услуги в Астрахани" });

export default async function Page() {
  const service = await getServicePageSSR('services');
  const content = sanitizeHtml(service?.content);
  return <><StaticSchema path="/services" />{service && content
    ? <ServicePage title={service.title} h1={service.h1 || service.title} description={service.short_description}>
        <section className="p-section"><div className="p-container p-reading-content" dangerouslySetInnerHTML={{ __html: content }} /></section>
      </ServicePage>
    : <Content managed={service} />}</>;
}
