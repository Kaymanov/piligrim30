import Image from 'next/image';
import { notFound } from 'next/navigation';
import { buildMetadata } from '@/lib/seo';
import { ArticleSchema, Breadcrumbs } from '@/components/seo/JsonLd';
import type { Metadata } from 'next';
import { LeadForm } from '@/components/forms/LeadForm';
import { getBlogPostBySlugSSR } from '@/lib/server-api';
import { sanitizeHtml } from '@/lib/sanitize';
import { mediaUrl } from '@/lib/api';
import { LegalIcon } from '@/components/ui/LegalIcon';
export const revalidate=60;
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{const {slug}=await params;const post=await getBlogPostBySlugSSR(slug);if(!post)notFound();return buildMetadata(`/blog/${slug}`,{title:post.title,description:post.excerpt},post);}
export default async function BlogPostPage({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params,post=await getBlogPostBySlugSSR(slug);if(!post)notFound();
  const date=post.published_at?new Date(post.published_at):null;
  return <article className="p-section p-detail"><div className="p-container p-detail-width"><ArticleSchema post={post}/><Breadcrumbs section="Статьи" href="/blog" title={post.title} path={`/blog/${post.slug}`}/>
  <header className="p-detail-header">{post.category_data&&<p className="p-section-eyebrow">{post.category_data.name}</p>}<h1>{post.h1||post.title}</h1><div className="p-detail-meta">{date&&Number.isFinite(date.getTime())&&<time dateTime={post.published_at}>{date.toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}</time>}{post.reading_time>0&&<span><LegalIcon name="clock" size={17}/>{post.reading_time} мин чтения</span>}{post.author&&<span>{post.author}</span>}</div></header>
  {post.cover_image&&<figure className="p-detail-cover"><Image src={mediaUrl(post.cover_image)!} alt="" fill sizes="(max-width: 900px) 100vw, 900px" priority/></figure>}
  <div className="p-reading-content p-article-content" dangerouslySetInnerHTML={{__html:sanitizeHtml(post.content)}}/>
  <section className="p-detail-cta"><h2>Нужна консультация?</h2><p>Оставьте заявку — юрист разберёт вашу ситуацию.</p><LeadForm/></section>
  </div></article>;
}
