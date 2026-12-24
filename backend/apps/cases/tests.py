from io import StringIO

from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.test import TestCase

from .models import Case


class CaseCardTests(TestCase):
    def test_card_edit_preserves_detail_and_seo(self):
        call_command('bootstrap_homepage', publish=True, stdout=StringIO())
        case = Case.objects.create(slug='example', title='Название дела', status='published',
                                   client_problem='<p>Полная ситуация</p>', result='<p>Полный итог</p>',
                                   seo_title='Отдельный заголовок')
        self.client.force_login(get_user_model().objects.create_superuser('editor', 'a@example.test', 'local'))
        fields = {'card_title': 'Заголовок', 'card_summary': 'Краткая ситуация', 'card_result': 'Краткий итог'}
        original = {key: getattr(case, key) for key in ('slug', 'title', 'client_problem', 'result', 'seo_title', 'status')}
        response = self.client.post(f'/admin/cases/case/{case.pk}/change/', {
            **original, **fields, 'sitemap_priority': '0.5', 'is_indexable': 'on',
            'is_followable': 'on', '_save': 'Сохранить',
        })
        self.assertEqual(response.status_code, 302)
        detail = self.client.get('/api/v1/cases/example/').json()
        self.assertEqual({key: detail[key] for key in original}, original)
        sections = self.client.get('/api/v1/homepage/').json()['sections']
        card = next(s for s in sections if s['kind'] == 'cases')['records'][0]
        self.assertEqual({key: card[key] for key in fields}, fields)

    def test_no_result_inferred_from_case_content(self):
        case = Case.objects.create(slug='blank', title='Дело', result='Подробный результат')
        self.assertEqual((case.card_title, case.card_summary, case.card_result), ('', '', ''))
