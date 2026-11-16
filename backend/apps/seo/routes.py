"""Public routes with editable SEO. Keep in sync with Next.js app routes."""
import re

STATIC_ROUTES = {
    '/': 'Главная',
    '/bankrotstvo-fizicheskih-lic': 'Банкротство физических лиц',
    '/spisanie-dolgov': 'Освобождение от долгов',
    '/bankrotstvo-pod-klyuch': 'Банкротство под ключ',
    '/kollektory': 'Защита от коллекторов',
    '/services': 'Юридические услуги',
    '/blog': 'Новости и статьи',
    '/cases': 'Кейсы',
    '/reviews': 'Отзывы',
    '/faq': 'Частые вопросы',
    '/contacts': 'Контакты',
    '/privacy-policy': 'Политика конфиденциальности',
    '/personal-data-consent': 'Согласие на обработку данных',
}

SERVICE_ROUTES = {
    '/bankrotstvo-fizicheskih-lic', '/spisanie-dolgov',
    '/bankrotstvo-pod-klyuch',
    '/kollektory', '/services',
}

# Legacy URLs remain valid redirects; the corresponding sections live on home.
ANCHOR_ROUTES = {'/reviews', '/faq', '/contacts'}

# These roots belong to infrastructure, not to the single-slug CMS renderer.
RESERVED_SLUGS = {'api', 'admin', 'ckeditor5', 'static', 'media', 'images',
                  'preview', '_next', 'icon', 'apple-icon', 'opengraph-image', 'twitter-image',
                  'favicon.ico', 'robots.txt', 'sitemap.xml', 'indexnow-key.txt'}


def dynamic_path(slug):
    if (not re.fullmatch(r'[a-zA-Z0-9_-]+', slug) or slug in RESERVED_SLUGS
            or '/' + slug in STATIC_ROUTES):
        return None
    return '/' + slug
