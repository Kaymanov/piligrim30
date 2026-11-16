"""Initialize the approved design on an existing editorial database."""
from io import StringIO

from django.core.management import call_command
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from apps.homepage.models import HomePage
from apps.homepage.services import build_draft, publish


class Command(BaseCommand):
    help = 'Готовит первый релиз дизайна, сохраняя существующий контент, контакты и заявки.'

    def add_arguments(self, parser):
        parser.add_argument('--dry-run', action='store_true')
        parser.add_argument('--publish', action='store_true')

    @transaction.atomic
    def handle(self, *args, **options):
        page = HomePage.objects.select_for_update().filter(pk=1).first()
        if page and page.version:
            self.stdout.write('Главная уже опубликована. Существующие черновики не изменены.')
            return
        if page and page.sections.exists():
            raise CommandError('Найден существующий черновик. Проверьте и опубликуйте его через админку.')

        call_command('bootstrap_homepage', stdout=StringIO())
        # The seed contains the approved sections, team, interface copy and tariff
        # options. No dump/fixtures from the local preview database are imported.
        payload = build_draft()
        self.stdout.write(f'Подготовлены {len(payload["sections"])} секций, '
                          f'{len(payload["team"])} сотрудника и {len(payload["questions"])} вопросов.')
        if options['publish']:
            version = publish('prepare_redesign')
            self.stdout.write(f'Опубликована версия {version}.')
        if options['dry_run']:
            transaction.set_rollback(True)
            self.stdout.write('DRY RUN: база не изменена.')
        else:
            self.stdout.write(self.style.SUCCESS('Дизайн подготовлен. Старые редакционные записи не изменены.'))
