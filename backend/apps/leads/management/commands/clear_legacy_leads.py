"""Remove only pre-release leads at an explicit timestamp, after a VPS backup."""
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone
from django.utils.dateparse import parse_datetime

from apps.leads.models import Lead


class Command(BaseCommand):
    help = 'Показывает или очищает старые заявки до указанного времени. По умолчанию — только подсчёт.'

    def add_arguments(self, parser):
        parser.add_argument('--before', required=True, help='ISO 8601 со смещением, например 2026-11-15T12:00:00Z')
        parser.add_argument('--apply', action='store_true')

    @transaction.atomic
    def handle(self, *args, **options):
        cutoff = parse_datetime(options['before'])
        if cutoff is None or timezone.is_naive(cutoff):
            raise CommandError('Укажите дату и время с часовым поясом, например 2026-11-15T12:00:00Z.')
        if cutoff > timezone.now():
            raise CommandError('Граница очистки не может находиться в будущем.')
        records = Lead.objects.filter(created_at__lt=cutoff)
        count = records.count()
        self.stdout.write(f'Заявок до {cutoff.isoformat()}: {count}.')
        if not options['apply']:
            self.stdout.write('DRY RUN: ничего не удалено. После резервной копии добавьте --apply.')
            return
        records.delete()
        self.stdout.write(self.style.SUCCESS(f'Удалено старых заявок: {count}. Новые заявки не затронуты.'))
