const homeSections: Record<string, string> = {
  '/reviews': '/#reviews', '/faq': '/#faq', '/contacts': '/#contact',
};

export function homepageLink(href: string) {
  return homeSections[href.replace(/\/$/, '')] || href;
}

// A logo click on the current route has no new page for Next.js to scroll to.
export function onHomeNavigation(event: { preventDefault(): void }) {
  if (window.location.pathname !== '/') return;
  if (!window.location.hash && !window.location.search) event.preventDefault();
  window.scrollTo({ top: 0, behavior: 'instant' });
}
