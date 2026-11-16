import { Suspense } from 'react';
import { StaticSchema } from '@/components/seo/JsonLd';
import { staticMetadata } from '@/lib/seo';
import { getCasesSSR } from '@/lib/server-api';
import { CaseCatalog } from '@/components/home/CaseCatalog';
export const generateMetadata = staticMetadata('/cases', { title:'Кейсы — результаты работы юридического кабинета', description:'Обезличенные результаты работы: ситуация, выполненная работа и итог дела.' });
export default async function CasesPage() {
  const records=await getCasesSSR();
  return <><StaticSchema path="/cases"/><Suspense><CaseCatalog records={records} showMocks={process.env.PILIGRIM_LOCAL_PREVIEW==='1'}/></Suspense></>;
}
