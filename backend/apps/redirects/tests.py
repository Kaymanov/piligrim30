from django.test import TestCase
from django.core.exceptions import ValidationError
from .models import Redirect


class PublicRedirectTests(TestCase):
    def test_resolver_only_returns_active_internal_redirects_with_their_status(self):
        for index, status in enumerate((301, 302)):
            record = Redirect.objects.create(old_path=f'/old-{index}', new_path='/#contact', status_code=status)
            response = self.client.get('/api/v1/redirects/resolve/', {'path': record.old_path})
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.json(), {'new_path': '/#contact', 'status_code': status})
            record.is_active = False
            record.save()
            self.assertEqual(self.client.get('/api/v1/redirects/resolve/', {'path': record.old_path}).status_code, 404)

    def test_invalid_targets_are_rejected_in_admin_and_not_exposed_by_resolver(self):
        for target in ('//example.com', 'https://example.com', '/old?loop=1', '/path/../old', '/\\example.com'):
            record = Redirect(old_path='/old', new_path=target)
            with self.subTest(target=target), self.assertRaises(ValidationError):
                record.full_clean()
        record = Redirect.objects.create(old_path='/unsafe', new_path='https://example.com')
        self.assertEqual(self.client.get('/api/v1/redirects/resolve/', {'path': record.old_path}).status_code, 404)
