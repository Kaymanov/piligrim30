import 'server-only';
import { cache } from 'react';
import type { HomeData } from './homepage';

const base = process.env.INTERNAL_API_URL || 'http://backend:8000/api/v1';
let lastPublished: HomeData | null = null;

// Uncached reads make publication immediately visible; the payload itself is a
// transactional published snapshot in Django. Never reuse a draft as fallback.
export const getHomepageSSR = cache(async (): Promise<HomeData | null> => {
  try {
    const r = await fetch(`${base}/homepage/`, { cache: 'no-store', signal: AbortSignal.timeout(4000) });
    if (!r.ok) return lastPublished;
    const data = await r.json() as HomeData;
    if (!Array.isArray(data.sections) || !data.version) return lastPublished;
    lastPublished = data;
    return data;
  } catch { return lastPublished; }
});

export async function getHomepagePreview(token: string): Promise<HomeData | null> {
  try {
    const r = await fetch(`${base}/homepage/preview/?token=${encodeURIComponent(token)}`, {
      cache: 'no-store', signal: AbortSignal.timeout(4000),
    });
    return r.ok ? await r.json() as HomeData : null;
  } catch { return null; }
}
