import { Suspense } from 'react';
import { StaticSchema } from '@/components/seo/JsonLd';
import Content from './content';
import { staticMetadata } from '@/lib/seo';
import { getBlogPostsSSR } from '@/lib/server-api';
export const generateMetadata=staticMetadata('/blog',{title:'Новости и статьи о банкротстве в Астрахани'});
export default async function Page(){const posts=await getBlogPostsSSR(true);return <><StaticSchema path="/blog"/><Suspense><Content initialPosts={posts} showMocks={process.env.PILIGRIM_LOCAL_PREVIEW==='1'}/></Suspense></>;}
