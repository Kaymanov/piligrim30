import json
import time
from copy import deepcopy
from io import StringIO
from unittest.mock import patch
from uuid import uuid4
from django.contrib.auth import get_user_model
from django.core import signing
from django.core.cache import caches
from django.core.exceptions import ValidationError
from django.core.management import call_command
from django.test import TestCase
from apps.blog.models import BlogPost
from apps.cases.models import Case
from apps.faq.models import FAQ
from apps.reviews.models import Review
from apps.leads.models import Lead
from .models import HomePage, HomeSection, SectionItem, TeamMember, InterfaceText, QuizOption, HomeRevision, NavigationLink
from .services import publish, build_draft
from .quiz import evaluate


ANSWERS = dict(debt_amount='1001to2000', has_overdue='over3', has_enforcement='yes',
               has_property=['only_home'], has_mortgage='no', income_type='salary')


class HomepageIntegrationTests(TestCase):
    def setUp(self):
        caches['default'].clear()
        caches['security'].clear()
        call_command('bootstrap_homepage', publish=True, stdout=StringIO())

    def snapshot_records(self):
        return [list(m.objects.values()) for m in (BlogPost, Case, FAQ, Review)]

    def test_homepage_includes_all_published_reviews_without_separate_page(self):
        for index in range(8):
            Review.objects.create(author_name=f'Автор {index}', text='Текст реального отзыва', rating=5, is_published=True)
        Review.objects.create(author_name='Черновик', text='Не опубликован', rating=5, is_published=False)
        publish('all reviews on home')
        data = self.client.get('/api/v1/homepage/').json()
        reviews = next(section for section in data['sections'] if section['kind'] == 'reviews')['records']
        self.assertEqual(len(reviews), 8)
        self.assertNotIn('Черновик', [review['author_name'] for review in reviews])

    def post_json(self, url, data):
        token = self.client.get('/api/v1/csrf/').json()['csrfToken']
        return self.client.post(url, json.dumps(data), content_type='application/json',
                                HTTP_X_CSRFTOKEN=token, HTTP_ORIGIN='http://localhost:3000', HTTP_USER_AGENT='Mozilla/5.0 Test Browser')

    def test_editor_can_open_each_section_and_configuration_in_admin(self):
        editor = get_user_model().objects.create_superuser('editor', 'editor@example.test', 'local-password')
        self.client.force_login(editor)
        for section in HomeSection.objects.all():
            response = self.client.get(f'/admin/homepage/homesection/{section.pk}/change/')
            self.assertEqual(response.status_code, 200, section.kind)
        for model, instance in [('teammember', TeamMember.objects.first()),
                                ('interfacetext', InterfaceText.objects.first()),
                                ('quizquestion', QuizOption.objects.first().question),
                                ('homerevision', HomeRevision.objects.first())]:
            self.assertEqual(self.client.get(f'/admin/homepage/{model}/{instance.pk}/change/').status_code, 200)

    def test_composition_uses_bounded_queries_for_all_sections_and_quiz_options(self):
        with self.assertNumQueries(8):
            payload = build_draft()
        self.assertEqual(len(payload['questions']), 6)
        self.assertEqual(len(payload['sections']), 12)

    def test_bootstrap_preserves_editorial_records_and_editor_changes(self):
        BlogPost.objects.create(title='Можно списать долги?', slug='old-slug', content='<p>Старый текст без замены.</p>', status='published')
        Case.objects.create(title='Списан долг', slug='old-case', result='<p>Исходный результат.</p>', status='published')
        FAQ.objects.create(question='Исходный вопрос?', answer='<p>Исходный ответ.</p>')
        Review.objects.create(author_name='Клиент', text='Долги списали.', is_published=True)
        before = self.snapshot_records()
        item = SectionItem.objects.filter(section__key='timeline').first()
        item.title = 'Название редактора'
        item.sort_order = 99
        item.save()
        lawyer = TeamMember.objects.first()
        lawyer.name = 'Имя редактора'
        lawyer.sort_order = 99
        lawyer.save()
        NavigationLink.objects.filter(group='header').update(sort_order=99)
        counts = (SectionItem.objects.count(), TeamMember.objects.count(), NavigationLink.objects.count())
        call_command('bootstrap_homepage', stdout=StringIO())
        self.assertEqual(before, self.snapshot_records())
        self.assertEqual(counts, (SectionItem.objects.count(), TeamMember.objects.count(), NavigationLink.objects.count()))
        self.assertEqual(SectionItem.objects.get(pk=item.pk).title, 'Название редактора')

    def test_dry_run_does_not_persist_or_publish(self):
        before = list(HomeRevision.objects.values())
        InterfaceText.objects.filter(key='form.name').delete()
        call_command('bootstrap_homepage', dry_run=True, publish=True, stdout=StringIO())
        self.assertFalse(InterfaceText.objects.filter(key='form.name').exists())
        self.assertEqual(before, list(HomeRevision.objects.values()))

    def test_draft_publish_restore_do_not_rewrite_records(self):
        post = BlogPost.objects.create(title='Исходный заголовок', slug='unchanged', content='Исходный текст', status='published')
        before = self.snapshot_records()
        page = HomePage.objects.get()
        original = deepcopy(page.published_payload)
        HomeSection.objects.filter(key='hero').update(title='Новый заголовок редактора')
        self.assertNotEqual(self.client.get('/api/v1/homepage/').json()['sections'][0]['title'], 'Новый заголовок редактора')
        publish('editor')
        self.assertEqual(self.client.get('/api/v1/homepage/').json()['sections'][0]['title'], 'Новый заголовок редактора')
        publish('editor', restore=original)
        self.assertEqual(HomePage.objects.get().version, 3)
        self.assertEqual(HomeSection.objects.get(key='hero').title, 'Новый заголовок редактора')
        self.assertEqual(before, self.snapshot_records())
        post.refresh_from_db()
        self.assertEqual(post.content, 'Исходный текст')

    def test_preview_expiry_permissions_and_draft_quiz(self):
        user = get_user_model().objects.create_superuser('editor', 'editor@example.test', 'test-only')
        token = signing.dumps(user.pk, salt='homepage-preview')
        InterfaceText.objects.filter(key='quiz.discussion.title').update(value='Черновик результата')
        response = self.client.get('/api/v1/homepage/preview/', {'token': token})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['version'], 'draft')
        self.assertIn('noindex', response['X-Robots-Tag'])
        draft_result = self.post_json('/api/v1/homepage/quiz-result/?token=' + token, {'answers': ANSWERS})
        self.assertEqual(draft_result.json()['title'], 'Черновик результата')
        self.assertEqual(self.client.get('/api/v1/homepage/preview/', {'token': 'invalid'}).status_code, 403)
        with patch('django.core.signing.time.time', return_value=time.time() + 1000):
            self.assertEqual(self.client.get('/api/v1/homepage/preview/', {'token': token}).status_code, 403)
        user.is_active = False
        user.save()
        self.assertEqual(self.client.get('/api/v1/homepage/preview/', {'token': token}).status_code, 403)

    def test_invalid_semantic_codes_cannot_publish(self):
        QuizOption.objects.filter(question__key='has_mortgage', code='yes').update(code='renamed')
        with self.assertRaises(ValidationError):
            publish('editor')
        self.assertEqual(HomePage.objects.get().version, 1)

    def test_quiz_outcomes_summary_and_exclusive_options(self):
        payload = HomePage.objects.get().published_payload
        self.assertEqual(evaluate(ANSWERS, payload)['code'], 'discussion')
        self.assertEqual(len(evaluate(ANSWERS, payload)['summary']), 6)
        self.assertEqual(evaluate({**ANSWERS, 'has_mortgage': 'yes'}, payload)['code'], 'property')
        self.assertEqual(evaluate({**ANSWERS, 'has_enforcement': 'unknown'}, payload)['code'], 'review')
        from rest_framework.exceptions import ValidationError as APIValidationError
        for answers in ({}, {**ANSWERS, 'debt_amount': 'unknown'}, {**ANSWERS, 'has_property': ['none', 'vehicle']}, {**ANSWERS, 'has_property': ['vehicle', 'vehicle']}):
            with self.assertRaises(APIValidationError):
                evaluate(answers, payload)

    def test_public_payload_has_no_demo_editorial_fallback(self):
        data = self.client.get('/api/v1/homepage/').json()
        for section in data['sections']:
            if section['kind'] in ('posts', 'cases', 'reviews', 'faq'):
                self.assertEqual(section['records'], [])
        self.assertEqual(len(data['team']), 3)
        self.assertEqual(data['settings']['email'], 'bfl-30rus@yandex.ru')

    @patch('apps.leads.views.send_lead_notification_task.delay')
    def test_quiz_lead_recomputes_result_and_replays_receipt(self, notify):
        lawyer = TeamMember.objects.first()
        public_name = lawyer.name
        lawyer.name = 'Черновое имя'
        lawyer.published = False
        lawyer.save()
        request_id = str(uuid4())
        data = {'phone': '+79171234567', 'name': 'Марина', 'consent_accepted': True,
                'source_page': 'http://localhost:3000/contacts', '_ts': int(time.time() * 1000) - 10000,
                '_hid': '1', 'request_id': request_id, 'quiz_answers': ANSWERS,
                'quiz_rules_version': 1, 'quiz_result': {'title': 'Поддельный результат'},
                'preferred_lawyer': lawyer.pk}
        first = self.post_json('/api/v1/leads/quiz/', data)
        self.assertEqual(first.status_code, 201, first.content)
        second = self.post_json('/api/v1/leads/quiz/', data)
        self.assertEqual(second.status_code, 201, second.content)
        self.assertEqual(first.json(), second.json())
        self.assertEqual(Lead.objects.count(), 1)
        lead = Lead.objects.get()
        self.assertEqual(lead.lawyer_name, public_name)
        self.assertEqual(lead.quiz_result['code'], 'discussion')
        self.assertNotEqual(lead.quiz_result['title'], 'Поддельный результат')
        self.assertEqual(lead.quiz_answers, ANSWERS)
        notify.assert_called_once()
        self.assertNotIn('phone', first.json())

    def test_malformed_requests_and_consent_still_required(self):
        for url in ('/api/v1/homepage/quiz-result/', '/api/v1/leads/'):
            self.assertEqual(self.post_json(url, []).status_code, 400)
        response = self.post_json('/api/v1/leads/', {'phone': '+79171234567', 'consent_accepted': False})
        self.assertEqual(response.status_code, 400)

    @patch('apps.leads.views.send_lead_notification_task.delay')
    def test_max_lead_uses_phone_without_profile_link(self, notify):
        response = self.post_json('/api/v1/leads/', {
            'phone': '+79171234567', 'consent_accepted': True, 'contact_method': 'max',
            '_ts': int(time.time() * 1000) - 10000, '_hid': '1',
        })
        self.assertEqual(response.status_code, 201, response.content)
        lead = Lead.objects.get()
        self.assertEqual(lead.contact_method, 'max')
        self.assertEqual(lead.max_contact, lead.phone)
        notify.assert_called_once()

    @patch('apps.leads.views.send_lead_notification_task.delay')
    def test_legacy_max_contact_is_preserved(self, notify):
        response = self.post_json('/api/v1/leads/', {
            'phone': '+79171234567', 'consent_accepted': True, 'contact_method': 'max',
            'max_contact': 'https://max.ru/u/existing-contact',
            '_ts': int(time.time() * 1000) - 10000, '_hid': '1',
        })
        self.assertEqual(response.status_code, 201, response.content)
        self.assertEqual(Lead.objects.get().max_contact, 'https://max.ru/u/existing-contact')

    def test_max_lead_still_requires_phone_and_consent(self):
        for phone, consent in [('', True), ('invalid', True), ('+79171234567', False)]:
            with self.subTest(phone=phone, consent=consent):
                response = self.post_json('/api/v1/leads/', {
                    'phone': phone, 'consent_accepted': consent, 'contact_method': 'max',
                })
                self.assertEqual(response.status_code, 400, response.content)
        self.assertFalse(Lead.objects.exists())
