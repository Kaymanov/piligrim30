"""Create the SEO singleton from existing public contacts without overwriting edits."""
from django.core.management.base import BaseCommand
from django.db import transaction
from apps.seo.models import SEOConfiguration
from apps.site_settings.models import SiteSettings


class Command(BaseCommand):
    help = 'Инициализация SEO из существующих контактов. Коды подтверждения и счётчики не выдумываются.'

    def add_arguments(self, parser):
        parser.add_argument('--dry-run', action='store_true')

    @transaction.atomic
    def handle(self, *args, **options):
        if SEOConfiguration.objects.exists():
            self.stdout.write('SEO уже настроено. Существующие значения не изменены.')
            return
        site = SiteSettings.objects.first()
        SEOConfiguration.objects.create(
            site_name=site.site_name if site else 'Правовой Пилигрим',
            organization_name=site.site_name if site else '',
            address=site.address if site else '', phone=site.phone if site else '',
        )
        if options['dry_run']:
            transaction.set_rollback(True)
            self.stdout.write('DRY RUN: настройки подготовлены, база не изменена.')
        else:
            self.stdout.write('SEO создано из текущих контактов. Заполните коды поисковиков и ID аналитики в админке.')
