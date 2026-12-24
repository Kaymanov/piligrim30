from django.test import TestCase



class DecorTests(TestCase):
    def test_toggle_without_republishing(self):
        from io import StringIO
        from django.core.management import call_command
        from .models import SiteSettings
        call_command('bootstrap_homepage', publish=True, stdout=StringIO())
        settings, _ = SiteSettings.objects.get_or_create()
        before = self.client.get('/api/v1/homepage/').json()
        self.assertTrue(before['settings']['new_year_decor'])
        settings.new_year_decor = False
        settings.save()
        after = self.client.get('/api/v1/homepage/').json()
        self.assertFalse(after['settings']['new_year_decor'])
        self.assertEqual(before['version'], after['version'])
