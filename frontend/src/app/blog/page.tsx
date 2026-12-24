import { Suspense } from 'react';
import { StaticSchema } from '@/components/seo/JsonLd';
import Content from './content';
import { staticMetadata } from '@/lib/seo';
import { getBlogPostsSSR } from '@/lib/server-api';
export const generateMetadata = staticMetadata("/blog", {
  title: "Статьи о банкротстве и защите прав заёмщиков — Правовой Пилигрим",
  description: "Статьи юристов «Правового Пилигрима» о банкротстве физических лиц, кредитах и защите от коллекторов. Разборы ситуаций и изменений в законодательстве.",
});
export default async function Page(){const posts=await getBlogPostsSSR(true);return <><StaticSchema path="/blog"/><Suspense><Content initialPosts={posts} showMocks={process.env.PILIGRIM_LOCAL_PREVIEW==='1'}/></Suspense></>;}
