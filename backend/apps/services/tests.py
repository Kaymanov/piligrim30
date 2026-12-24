from io import StringIO

from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.test import TestCase

from .models import Service


class ServicePageTests(TestCase):
    def install(self):
        call_command('install_service_pages', stdout=StringIO())

    def test_install_preserves_published_content_and_drafts(self):
        legacy = Service.objects.create(slug='yuridicheskie-uslugi', title='Старый адрес', content='Сохранить')
        draft = Service.objects.create(slug='kollektory', title='Черновик', status='draft')
        self.install()
        page = Service.objects.get(slug='services')
        self.assertTrue(page.keep_catalog)
        self.assertEqual(page.catalog_items.count(), 17)
        card = page.catalog_items.first()
        card.title = 'Новое направление'
        card.save()
        self.install()
        legacy.refresh_from_db()
        draft.refresh_from_db()
        self.assertEqual(legacy.content, 'Сохранить')
        self.assertEqual(draft.status, 'draft')
        self.assertEqual(Service.objects.count(), 6)
        items = self.client.get('/api/v1/services/services/').json()['catalog_items']
        self.assertEqual(len(items), 17)
        self.assertEqual(items[0]['title'], card.title)
        self.assertEqual(items[-1]['kind'], 'note')

    def test_five_public_routes_and_admin(self):
        self.install()
        self.client.force_login(get_user_model().objects.create_superuser('editor', 'a@example.test', 'local'))
        for slug in ('bankrotstvo-fizicheskih-lic', 'spisanie-dolgov', 'bankrotstvo-pod-klyuch', 'kollektory', 'services'):
            with self.subTest(slug=slug):
                page = Service.objects.get(slug=slug)
                self.assertEqual(self.client.get(f'/api/v1/services/{slug}/').json()['h1'], page.h1)
                response = self.client.get(f'/admin/services/service/{page.pk}/change/')
                self.assertEqual(response.status_code, 200)
                self.assertEqual('catalog_items-TOTAL_FORMS' in response.content.decode(), slug == 'services')
