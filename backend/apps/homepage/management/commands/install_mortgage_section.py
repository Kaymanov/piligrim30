from django.core.exceptions import ValidationError
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.db.models import F

from apps.homepage.defaults import ITEMS, SECTIONS
from apps.homepage.models import HomePage, HomeSection, SectionItem
from apps.homepage.services import publish_mortgage_section


class Command(BaseCommand):
    help = 'Добавляет секцию об ипотеке перед блоком ситуаций. По запросу публикует только эту секцию.'

    def add_arguments(self, parser):
        parser.add_argument('--publish', action='store_true')

    @transaction.atomic
    def handle(self, *args, **options):
        page = HomePage.objects.select_for_update().filter(pk=1).first()
        if not page:
            raise CommandError('Сначала подготовьте главную страницу.')
        problems = page.sections.filter(kind='problems').first()
        if not problems:
            raise CommandError('Секция «Когда обратиться» не найдена.')

        mortgage = page.sections.filter(key='mortgage').first()
        if not mortgage:
            page.sections.filter(sort_order__gte=problems.sort_order).update(sort_order=F('sort_order') + 1)
            defaults = next(entry for entry in SECTIONS if entry['key'] == 'mortgage')
            mortgage = HomeSection.objects.create(page=page, sort_order=problems.sort_order, **defaults)
            SectionItem.objects.bulk_create([
                SectionItem(section=mortgage, sort_order=position, title=title, text=text, icon=icon)
                for position, (title, text, icon) in enumerate(ITEMS['mortgage'])
            ])

        if not options['publish']:
            self.stdout.write('Секция об ипотеке доступна в черновике главной.')
            return
        if not mortgage.enabled:
            raise CommandError('Секция об ипотеке отключена в админке.')

        try:
            version = publish_mortgage_section(mortgage, 'install_mortgage_section')
        except ValidationError as exc:
            raise CommandError(' '.join(exc.messages)) from exc
        self.stdout.write(f'Секция об ипотеке опубликована в версии {version}.')
