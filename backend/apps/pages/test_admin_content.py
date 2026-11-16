from django.contrib.auth import get_user_model
from django.core.cache import caches
from django.test import TestCase

from apps.pages.models import Page
from apps.services.models import Service
from apps.seo.models import SEOPage, SEOConfiguration


class AdminContentTests(TestCase):
    def setUp(self):
        caches['default'].clear()
        caches['security'].clear()
        self.admin = get_user_model().objects.create_superuser('content-audit', 'audit@example.test', 'local-test-password')
        self.client.force_login(self.admin)

    def test_service_admin_save_updates_warmed_public_api_without_a_build(self):
        service = Service.objects.create(title='Прежнее название', slug='spisanie-dolgov', status='published')
        url = '/api/v1/services/spisanie-dolgov/'
        self.assertEqual(self.client.get(url).json()['title'], 'Прежнее название')
        response = self.client.post(f'/admin/services/service/{service.pk}/change/', {
            'title': 'Название из админки', 'slug': service.slug, 'h1': 'Новый H1',
            'short_description': 'Новый вводный текст', 'content': '<p>Новый основной текст</p>',
            'status': 'published', 'seo_title': 'SEO услуги из админки',
            'is_indexable': 'on', 'is_followable': 'on', 'sitemap_priority': '0.5', '_save': 'Сохранить',
        })
        self.assertEqual(response.status_code, 302)
        data = self.client.get(url).json()
        self.assertEqual(data['h1'], 'Новый H1')
        self.assertEqual(data['content'], '<p>Новый основной текст</p>')
        self.assertEqual(self.client.get('/api/v1/seo/page/?path=/spisanie-dolgov').json()['seo_title'], 'SEO услуги из админки')
        service.refresh_from_db()
        service.status = 'draft'
        service.save()
        self.assertEqual(self.client.get(url).status_code, 404)

    def test_page_admin_updates_document_content_immediately(self):
        page = Page.objects.create(title='Документ', slug='privacy-policy', content='<p>Старый текст</p>', status='published')
        url = '/api/v1/pages/privacy-policy/'
        self.assertEqual(self.client.get(url).status_code, 200)
        response = self.client.post(f'/admin/pages/page/{page.pk}/change/', {
            'title': page.title, 'slug': page.slug, 'h1': 'Документ из админки', 'content': '<p>Новый текст</p>',
            'status': 'published', 'is_indexable': 'on', 'is_followable': 'on', 'sitemap_priority': '0.5', '_save': 'Сохранить',
        })
        self.assertEqual(response.status_code, 302)
        self.assertEqual(self.client.get(url).json()['content'], '<p>Новый текст</p>')

    def test_seo_admin_changes_are_visible_to_metadata_api_and_sitemap(self):
        config = SEOConfiguration.objects.create(indexing_enabled=False)
        response = self.client.get(f'/admin/seo/seoconfiguration/{config.pk}/change/')
        self.assertContains(response, 'индексация закрыта')
        response = self.client.post('/admin/seo/seopage/add/', {
            'path': '/spisanie-dolgov', 'seo_title': 'Отдельный SEO заголовок',
            'seo_description': 'Описание из админки', 'is_followable': 'on',
            'schema_type': 'Service', '_save': 'Сохранить',
        })
        self.assertEqual(response.status_code, 302)
        self.assertTrue(SEOPage.objects.filter(path='/spisanie-dolgov').exists())
        data = self.client.get('/api/v1/seo/page/?path=/spisanie-dolgov').json()
        self.assertEqual(data['seo_title'], 'Отдельный SEO заголовок')
        self.assertFalse(data['is_indexable'])
        self.assertEqual(self.client.get('/api/v1/seo/sitemap/').json(), [])
