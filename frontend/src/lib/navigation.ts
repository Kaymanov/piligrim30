const homeSections: Record<string, string> = {
  '/reviews': '/#reviews', '/faq': '/#faq', '/contacts': '/#contact',
};

export function homepageLink(href: string) {
  return homeSections[href.replace(/\/$/, '')] || href;
}
