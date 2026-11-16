'use client';
import { createContext, useContext } from 'react';
import type { HomeData } from '@/lib/homepage';
import defaults from '@/lib/interface-defaults.json';

const Context = createContext<HomeData | null>(null);
export function HomepageProvider({ data, children }: { data: HomeData | null; children: React.ReactNode }) {
  return <Context.Provider value={data}>{children}</Context.Provider>;
}
export function useHomepage() { return useContext(Context); }
export function useCopy() {
  const data = useHomepage();
  return (key: string) => data?.texts[key] ?? (defaults as Record<string, string>)[key] ?? key;
}
export function useContacts() {
  const data = useHomepage();
  const s = data?.settings;
  const phone = s?.phone || '+7 (996) 505-70-50';
  return { ...s, phone, tel: `tel:${phone.replace(/[^+\d]/g, '')}`,
    site_name: s?.site_name || 'Правовой Пилигрим', subtitle: s?.subtitle || 'юридический кабинет · Астрахань',
    email: s?.email || 'bfl-30rus@yandex.ru', address: s?.address || 'Астрахань, ул. Савушкина, 43, офис 103, 1 этаж',
    max_url: s?.max_url?.startsWith('https://') ? s.max_url : '',
  };
}
