import 'server-only';
import { permanentRedirect } from 'next/navigation';

export type PageSearch = Record<string, string | string[] | undefined>;
export function redirectHomeSection(anchor: string, params: PageSearch): never {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (Array.isArray(value)) value.forEach(item => query.append(key, item));
    else if (value !== undefined) query.set(key, value);
  }
  permanentRedirect(`/${query.size ? `?${query}` : ''}#${anchor}`);
}
