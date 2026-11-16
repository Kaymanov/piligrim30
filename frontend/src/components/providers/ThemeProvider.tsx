'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { storedTheme, THEME_STORAGE_KEY, type Theme } from '@/lib/theme';
const Context = createContext<{ resolvedTheme: string; setTheme: (theme: Theme) => void }>({ resolvedTheme: 'light', setTheme: () => {} });
export function useTheme() { return useContext(Context); }
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [resolvedTheme, setResolved] = useState('light');
  useEffect(() => {
    let theme = storedTheme();
    const apply = () => {
      document.documentElement.classList.toggle('dark', theme === 'dark'); setResolved(theme);
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#142034' : '#ffffff');
    };
    const changed = (event: Event) => { theme = (event as CustomEvent<Theme>).detail || storedTheme(); apply(); };
    apply(); window.addEventListener('theme-change', changed);
    return () => { window.removeEventListener('theme-change', changed); };
  }, []);
  return <Context.Provider value={{ resolvedTheme, setTheme: theme => { try { localStorage.setItem(THEME_STORAGE_KEY, theme); } catch {} window.dispatchEvent(new CustomEvent('theme-change', { detail: theme })); } }}><MotionConfig reducedMotion="user">{children}</MotionConfig></Context.Provider>;
}
