import json
from pathlib import Path

from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from apps.services.models import CatalogItem, Service


class Command(BaseCommand):
    help = 'Создаёт недостающие страницы услуг без перезаписи существующих записей.'

    @transaction.atomic
    def handle(self, *args, **options):
        source = Path(__file__).resolve().parents[2] / 'initial_catalog.json'
        data = json.loads(source.read_text(encoding='utf-8'))
        for slug, fields in data['pages'].items():
            page, created = Service.objects.get_or_create(slug=slug, defaults={
                **fields, 'status': 'published', 'published_at': timezone.now(),
                'keep_catalog': slug == 'services',
            })
            if slug == 'services' and created:
                CatalogItem.objects.bulk_create([
                    CatalogItem(service=page, sort_order=i, **item)
                    for i, item in enumerate(data['catalog'], 1)
                ])
            status = 'создана' if created else 'без изменений'
            self.stdout.write(f'/{slug} — {status}')
