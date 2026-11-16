from copy import deepcopy
from io import StringIO

from django.core.management import call_command
from django.test import TestCase

from .models import HomePage, HomeRevision, HomeSection, QuizQuestion, QuizOption
from .quiz import evaluate
from .services import build_draft, publish, validate_composition

ANSWERS = dict(debt_amount='180to300', has_overdue='over3', has_enforcement='yes',
               has_property=['only_home'], has_mortgage='no', income_type='salary')
LEGACY_OPTIONS = [('under300', 'До 300 000 ₽'), ('300to500', '300 000 — 500 000 ₽'),
                  ('500to1000', '500 000 — 1 000 000 ₽'), ('over1000', 'Более 1 000 000 ₽')]


class QuizPricingTests(TestCase):
    def setUp(self):
        call_command('bootstrap_homepage', publish=True, stdout=StringIO())

    def test_api_returns_all_approved_fees_and_the_individual_minimum(self):
        for code, amount, minimum in [
            ('180to300', 80_000, False), ('301to400', 90_000, False),
            ('401to500', 100_000, False), ('501to800', 110_000, False),
            ('801to1000', 120_000, False), ('1001to2000', 140_000, False),
            ('over2000', 150_000, True), ('under180', None, False),
        ]:
            with self.subTest(debt=code):
                response = self.client.post('/api/v1/homepage/quiz-result/',
                    {'answers': {**ANSWERS, 'debt_amount': code}, 'pricing': {'amount_rub': 1}},
                    content_type='application/json')
                self.assertEqual(response.status_code, 200, response.content)
                self.assertEqual(response.json()['pricing'], {'amount_rub': amount, 'minimum': minimum})
                self.assertEqual(len(response.json()['summary']), 6)

    def legacy_payload(self):
        payload = deepcopy(HomePage.objects.get(pk=1).published_payload)
        debt = next(q for q in payload['questions'] if q['key'] == 'debt_amount')
        debt['options'] = [{'code': code, 'label': label, 'exclusive': False} for code, label in LEGACY_OPTIONS]
        return payload

    def test_historical_ranges_remain_valid_without_inventing_a_fee(self):
        payload = self.legacy_payload()
        validate_composition(payload)
        for code, _ in LEGACY_OPTIONS:
            self.assertIsNone(evaluate({**ANSWERS, 'debt_amount': code}, payload)['pricing'])

    def test_upgrade_preserves_revisions_and_unrelated_drafts_and_is_idempotent(self):
        payload = self.legacy_payload()
        version = publish('historical', restore=payload)
        question = QuizQuestion.objects.get(key='debt_amount')
        question.options.all().delete()
        for index, (code, label) in enumerate(LEGACY_OPTIONS):
            QuizOption.objects.create(question=question, code=code, label=label, sort_order=index)
        call_command('bootstrap_homepage', stdout=StringIO())
        self.assertEqual(set(question.options.values_list('code', flat=True)), {code for code, _ in LEGACY_OPTIONS})
        HomeSection.objects.filter(key='hero').update(body='Неопубликованная правка')
        call_command('update_quiz_pricing', publish=True, stdout=StringIO())
        updated = HomePage.objects.get(pk=1)
        self.assertEqual(HomeRevision.objects.get(version=version).payload, {**payload, 'version': version})
        self.assertEqual(HomeSection.objects.get(key='hero').body, 'Неопубликованная правка')
        hero = next(s for s in updated.published_payload['sections'] if s['key'] == 'hero')
        self.assertNotEqual(hero['body'], 'Неопубликованная правка')
        self.assertIn('бесплатно', updated.published_payload['texts']['hero.free_consultation'])
        validate_composition(build_draft())
        call_command('update_quiz_pricing', publish=True, stdout=StringIO())
        self.assertEqual(HomePage.objects.get(pk=1).version, updated.version)

    def test_dry_run_preserves_published_data_and_draft_options(self):
        original = HomePage.objects.get(pk=1).published_payload
        options = list(QuizOption.objects.values())
        call_command('update_quiz_pricing', publish=True, dry_run=True, stdout=StringIO())
        self.assertEqual(HomePage.objects.get(pk=1).published_payload, original)
        self.assertEqual(list(QuizOption.objects.values()), options)
