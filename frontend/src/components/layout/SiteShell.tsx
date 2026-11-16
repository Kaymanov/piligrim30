'use client';
import { TopProgressBar } from '@/components/ui/TopProgressBar';
import { usePathname } from 'next/navigation';
import { Header } from './Header';
import { Footer } from './Footer';
import { MobileBar } from './MobileBar';
import { DeferredWidgets } from './DeferredWidgets';
export function SiteShell({ children }: { children: React.ReactNode }) {
  const preview = usePathname() === '/preview';
  if (preview) return children;
  return <><TopProgressBar /><Header /><main id="main-content" tabIndex={-1} className="p-main">{children}</main><Footer /><MobileBar /><DeferredWidgets /></>;
}
