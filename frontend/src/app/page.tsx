import { StaticSchema } from '@/components/seo/JsonLd';
import { Homepage } from '@/components/home/Homepage';
import { staticMetadata } from '@/lib/seo';
export const generateMetadata = staticMetadata('/', { title: 'Банкротство и освобождение от долгов в Астрахани — Правовой Пилигрим' });
export default function Home() { return <><StaticSchema path="/" /><Homepage showCaseMocks={process.env.PILIGRIM_LOCAL_PREVIEW === '1'} showReviewMocks={process.env.PILIGRIM_LOCAL_PREVIEW === '1'} showFaqMocks={process.env.PILIGRIM_LOCAL_PREVIEW === '1'} showPostMocks={process.env.PILIGRIM_LOCAL_PREVIEW === '1'} /></>; }
