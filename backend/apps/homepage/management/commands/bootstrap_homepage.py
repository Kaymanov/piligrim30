from django.core.management.base import BaseCommand
from django.db import transaction
from apps.homepage.models import (HomePage, HomeSection, SectionItem, TeamMember,
                                  InterfaceText, NavigationLink, QuizQuestion, QuizOption)
from apps.homepage.defaults import SECTIONS, ITEMS, TEXTS, NAVIGATION, QUESTIONS, TEAM
from apps.homepage.services import publish
from apps.site_settings.models import SiteSettings


class Command(BaseCommand):
    help = 'Идемпотентно добавляет только отсутствующее оформление главной. Записи блога/кейсов/FAQ/отзывов не меняет.'

    def add_arguments(self, parser):
        parser.add_argument('--dry-run', action='store_true')
        parser.add_argument('--publish', action='store_true')

    @transaction.atomic
    def handle(self, *args, **options):
        page, created = HomePage.objects.get_or_create(pk=1)
        first_setup = created or (page.version == 0 and not page.sections.exists())
        for index, values in enumerate(SECTIONS):
            data = values.copy()
            key = data.pop('key')
            section, section_created = HomeSection.objects.get_or_create(key=key, defaults={**data, 'page': page, 'sort_order': index})
            for n, item in enumerate(ITEMS.get(key, [])):
                title, text, icon, *duration = item
                # Identity uses initial title, so an editor can change it without causing duplicates on rerun.
                if section_created:
                    SectionItem.objects.create(section=section, title=title, text=text, details=text,
                                               icon=icon, duration_label=duration[0] if duration else '', sort_order=n)
        for key, value in TEXTS.items():
            InterfaceText.objects.get_or_create(key=key, defaults={'label': f'{key.split(".")[0]} · {value[:100]}', 'value': value})
        for group, links in NAVIGATION.items():
            for n, (label, href) in enumerate(links):
                if first_setup:
                    NavigationLink.objects.create(group=group, sort_order=n, label=label, href=href)
        for index, data in enumerate(TEAM):
            values = data.copy()
            if index:
                values.update(specialization_one='Банкротство граждан',
                              specialization_two='Судебное представительство и защита интересов клиентов')
            if first_setup:
                TeamMember.objects.create(sort_order=index, **values)
        for index, (key, title, multiple, opts) in enumerate(QUESTIONS):
            q, question_created = QuizQuestion.objects.get_or_create(key=key, defaults={'title': title, 'multiple': multiple, 'sort_order': index})
            # Existing broad debt ranges belong to earlier quiz revisions. Upgrade
            # them explicitly with update_quiz_pricing, never mix both schemas.
            if key == 'debt_amount' and not question_created and q.options.exists():
                continue
            for order, (code, label) in enumerate(opts):
                QuizOption.objects.get_or_create(question=q, code=code, defaults={'label': label, 'sort_order': order, 'exclusive': multiple and code == 'none'})
        site = SiteSettings.objects.first()
        site_created = site is None
        if site_created:
            site = SiteSettings.objects.create()
        updates = {}
        for field, value in dict(phone='+7 (996) 505-70-50', email='bfl-30rus@yandex.ru',
                                 max_url='https://max.ru/u/f9LHodD0cOIFQAzDHYV_BbW0vBDnGvWJuUPmwE6JjSCgYg3s3T_F1x7UL2Q',
                                 address='Астрахань, ул. Савушкина, 43, офис 103, 1 этаж', working_hours='Пн–Пт: 9:00–18:00',
                                 company_details='ИП Бурлуцкий Олег Алексеевич · ИНН 301725946606 · ОГРНИП 323300000044992',
                                 map_constructor_id='68c20cd9aa764315d0c340839e671ba34c919d34098b722c52b3ed605999242e').items():
            # Existing contacts/requisites belong to the VPS, including blank
            # values. Only initialize the newly added MAX/map fields there.
            if not getattr(site, field) and (site_created or field in ('max_url', 'map_constructor_id')):
                updates[field] = value
        if updates:
            SiteSettings.objects.filter(pk=site.pk).update(**updates)
        if options['publish']:
            version = publish('bootstrap_homepage')
            self.stdout.write(f'Публикация версии {version}')
        if options['dry_run']:
            transaction.set_rollback(True)
            self.stdout.write('DRY RUN: транзакция отменена; база не изменена.')
        else:
            self.stdout.write(self.style.SUCCESS('Главная подготовлена. Существующие редакционные записи не изменены.'))
