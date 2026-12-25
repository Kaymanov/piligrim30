from io import StringIO
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
from django.core.management import call_command
from django.test import TestCase, override_settings

from apps.homepage.models import HomePage
from apps.pages.models import Page
from apps.redirects.models import Redirect
from apps.services.models import Service
from apps.site_settings.models import SiteSettings
from .models import SEOConfiguration


class SEOReleaseTests(TestCase):
    def test_initialize_preserves_contacts_and_existing_settings(self):
        site = SiteSettings.objects.create(site_name='Название из БД', address='Адрес из БД', phone='+79990000000')
        call_command('prepare_seo', dry_run=True, stdout=StringIO())
        self.assertFalse(SEOConfiguration.objects.exists())
        call_command('prepare_seo', stdout=StringIO())
        config = SEOConfiguration.objects.get()
        self.assertEqual((config.organization_name, config.address, config.phone), (site.site_name, site.address, site.phone))
        self.assertFalse(config.indexnow_enabled)
        self.assertEqual(config.google_verification, '')
        config.site_name = 'Редакторское название'
        config.save()
        call_command('prepare_seo', stdout=StringIO())
        config.refresh_from_db()
        self.assertEqual(config.site_name, 'Редакторское название')
        site.refresh_from_db()
        self.assertEqual(site.site_name, 'Название из БД')

    def test_published_landing_pages_reach_metadata_and_sitemap(self):
        Page.objects.create(title='Посадочная', slug='new-landing', status='published', seo_title='SEO страницы')
        Service.objects.create(title='Новая услуга', slug='new-service', status='published', seo_title='SEO услуги')
        Page.objects.create(title='Черновик', slug='draft-page')
        for slug, title in (('new-landing', 'SEO страницы'), ('new-service', 'SEO услуги')):
            self.assertEqual(self.client.get('/api/v1/seo/page/', {'path': '/' + slug}).json()['seo_title'], title)
        paths = {item['path'] for item in self.client.get('/api/v1/seo/sitemap/').json()}
        self.assertTrue({'/new-landing', '/new-service'}.issubset(paths))
        self.assertNotIn('/draft-page', paths)
        self.assertEqual(self.client.get('/api/v1/seo/page/', {'path': '/draft-page'}).status_code, 404)

    def test_reserved_routes_and_redirects_are_excluded(self):
        for slug in ('admin', 'api', 'preview', 'icon', 'images'):
            Page.objects.create(title=slug, slug=slug, status='published')
            self.assertEqual(self.client.get('/api/v1/seo/page/', {'path': '/' + slug}).status_code, 404)
        Page.objects.create(title='Перенесена', slug='moved', status='published')
        Redirect.objects.create(old_path='/moved', new_path='/services')
        Redirect.objects.create(old_path='/spisanie-dolgov/', new_path='/services')
        paths = {item['path'] for item in self.client.get('/api/v1/seo/sitemap/').json()}
        self.assertFalse({'/moved', '/spisanie-dolgov', '/admin', '/api', '/preview', '/icon', '/images'} & paths)

    def test_legacy_services_redirects_to_the_only_catalog_url(self):
        Service.objects.create(title='Старый каталог', slug='yuridicheskie-uslugi', status='published')
        response = self.client.get('/api/v1/redirects/resolve/', {'path': '/yuridicheskie-uslugi'})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {'new_path': '/services', 'status_code': 301})
        paths = {item['path'] for item in self.client.get('/api/v1/seo/sitemap/').json()}
        self.assertIn('/services', paths)
        self.assertNotIn('/yuridicheskie-uslugi', paths)

    def test_service_takes_precedence_for_duplicate_slug(self):
        Page.objects.create(title='Документ', slug='shared', status='published', is_indexable=True)
        Service.objects.create(title='Услуга', slug='shared', status='published', seo_title='Приоритет услуги', is_indexable=False)
        self.assertEqual(self.client.get('/api/v1/seo/page/', {'path': '/shared'}).json()['seo_title'], 'Приоритет услуги')
        paths = {item['path'] for item in self.client.get('/api/v1/seo/sitemap/').json()}
        self.assertNotIn('/shared', paths)

    @override_settings(SITE_URL='https://piligrim30.ru', INDEXNOW_KEY='test-indexnow-key')
    @patch('apps.seo.signals.notify_indexnow.delay')
    def test_landing_and_homepage_publication_notify_indexnow(self, delay):
        SEOConfiguration.objects.create(indexnow_enabled=True)
        with self.captureOnCommitCallbacks(execute=True):
            page = Page.objects.create(title='Посадочная', slug='new-landing', status='published')
        delay.assert_called_with(['/new-landing'])
        with self.captureOnCommitCallbacks(execute=True):
            page.slug = 'renamed-landing'
            page.save()
        delay.assert_called_with(['/new-landing', '/renamed-landing'])
        delay.reset_mock()
        with self.captureOnCommitCallbacks(execute=True):
            homepage = HomePage.objects.create()
        delay.assert_not_called()
        with self.captureOnCommitCallbacks(execute=True):
            homepage.version = 1
            homepage.published_payload = {'version': 1}
            homepage.save(update_fields=['version', 'published_payload'])
        delay.assert_called_with(['/'])

    def test_analytics_admin_validation_and_readiness(self):
        valid = SiteSettings(yandex_metrika_id='12345678', google_analytics_id='G-ABC12345')
        valid.full_clean()
        for field, value in (('yandex_metrika_id', '<script>'), ('google_analytics_id', 'UA-12345')):
            with self.subTest(field=field), self.assertRaises(ValidationError):
                site = SiteSettings(**{field: value})
                site.full_clean()
        user = get_user_model().objects.create_superuser('seo-editor', 'seo@example.test', 'test-only')
        self.client.force_login(user)
        config = SEOConfiguration.objects.create()
        Page.objects.create(title='Нет метаданных', slug='missing-seo', status='published')
        response = self.client.get(f'/admin/seo/seoconfiguration/{config.pk}/change/')
        self.assertContains(response, 'Страницы: 1, без title/description: 1')
        self.assertContains(response, 'Метрика: ID не задан')
