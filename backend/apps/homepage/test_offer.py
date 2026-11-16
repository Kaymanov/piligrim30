from io import StringIO

from django.core.management import call_command
from django.test import TestCase

from .models import HomePage, HomeRevision, HomeSection, InterfaceText, TeamMember
from .services import publish


class HomepageOfferTests(TestCase):
    def setUp(self):
        call_command('bootstrap_homepage', stdout=StringIO())
        HomeSection.objects.filter(key='hero').update(
            side_title='Олег Бурлацкий', side_text='Директор юридического кабинета',
            image_alt='Олег Бурлацкий, директор юридического кабинета',
        )
        TeamMember.objects.filter(name='Олег Бурлуцкий').update(
            name='Олег Бурлацкий', role='Директор', experience_text='8 лет', is_demo=True,
        )
        InterfaceText.objects.filter(key__startswith='hero.').delete()
        publish('previous copy')

    def test_update_preserves_unpublished_edits_and_is_idempotent(self):
        hero = HomeSection.objects.get(key='hero')
        published_body = hero.body
        hero.body = 'Неопубликованный текст редактора'
        hero.save()
        other_lawyer = TeamMember.objects.get(name='Михаил')

        call_command('update_homepage_offer', publish=True, stdout=StringIO())
        page = HomePage.objects.get(pk=1)
        payload = page.published_payload
        published_hero = next(section for section in payload['sections'] if section['kind'] == 'hero')
        self.assertEqual(published_hero['body'], published_body)
        self.assertEqual(published_hero['side_title'], 'Олег Бурлуцкий')
        self.assertEqual(published_hero['side_text'], 'Руководитель юридического кабинета')
        hero.refresh_from_db()
        self.assertEqual(hero.body, 'Неопубликованный текст редактора')
        oleg = next(member for member in payload['team'] if member['name'] == 'Олег Бурлуцкий')
        self.assertEqual(oleg['experience_text'], 'Более 8 лет')
        self.assertFalse(oleg['is_demo'])
        other_lawyer.refresh_from_db()
        self.assertEqual(other_lawyer.experience_text, '8 лет')
        self.assertTrue(other_lawyer.is_demo)
        self.assertEqual(payload['texts']['hero.price'], '80\u00a0000\u00a0₽')
        self.assertEqual(payload['texts']['hero.installments'], 'Оплата услуг в рассрочку')
        self.assertIn('180\u00a0000 до 300\u00a0000', payload['texts']['hero.price_condition'])

        version = page.version
        count = HomeRevision.objects.count()
        call_command('update_homepage_offer', publish=True, stdout=StringIO())
        page.refresh_from_db()
        self.assertEqual(page.version, version)
        self.assertEqual(HomeRevision.objects.count(), count)

    def test_dry_run_preserves_draft_and_published_data(self):
        original = HomePage.objects.get(pk=1).published_payload
        count = HomeRevision.objects.count()
        call_command('update_homepage_offer', publish=True, dry_run=True, stdout=StringIO())
        self.assertEqual(HomePage.objects.get(pk=1).published_payload, original)
        self.assertEqual(HomeSection.objects.get(key='hero').side_title, 'Олег Бурлацкий')
        self.assertEqual(HomeRevision.objects.count(), count)
        self.assertFalse(InterfaceText.objects.filter(key='hero.price').exists())
