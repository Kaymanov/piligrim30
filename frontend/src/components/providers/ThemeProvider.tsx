'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
type Theme = 'light' | 'dark' | 'system';
const Context = createContext<{ resolvedTheme: string; setTheme: (theme: Theme) => void }>({ resolvedTheme: 'light', setTheme: () => {} });
function storedTheme(): Theme {
  try { const value = localStorage.getItem('theme'); if (value === 'dark' || value === 'system') return value; } catch {}
  return 'light';
}
export function useTheme() { return useContext(Context); }
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [resolvedTheme, setResolved] = useState('light');
  useEffect(() => {
    let theme = storedTheme();
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const resolved = theme === 'system' ? media.matches ? 'dark' : 'light' : theme;
      document.documentElement.classList.toggle('dark', resolved === 'dark'); setResolved(resolved);
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', resolved === 'dark' ? '#142034' : '#ffffff');
    };
    const changed = (event: Event) => { theme = (event as CustomEvent<Theme>).detail || storedTheme(); apply(); };
    apply(); media.addEventListener('change', apply); window.addEventListener('theme-change', changed);
    return () => { media.removeEventListener('change', apply); window.removeEventListener('theme-change', changed); };
  }, []);
  return <Context.Provider value={{ resolvedTheme, setTheme: theme => { try { localStorage.setItem('theme', theme); } catch {} window.dispatchEvent(new CustomEvent('theme-change', { detail: theme })); } }}><MotionConfig reducedMotion="user">{children}</MotionConfig></Context.Provider>;
}
