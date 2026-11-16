"""Apply approved profile and pricing copy without publishing unrelated drafts."""
from copy import deepcopy

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from apps.homepage.defaults import TEXTS
from apps.homepage.models import HomePage, HomeSection, InterfaceText, TeamMember
from apps.homepage.services import publish


def corrected_identity(value):
    if isinstance(value, str):
        for old, new in (
            ('Бурлацкий', 'Бурлуцкий'), ('Директор', 'Руководитель'),
            ('директор', 'руководитель'), ('опыт 8 лет', 'опыт более 8 лет'),
        ):
            value = value.replace(old, new)
        return value
    if isinstance(value, list):
        return [corrected_identity(item) for item in value]
    if isinstance(value, dict):
        return {key: corrected_identity(item) for key, item in value.items()}
    return value


def update_profile(member):
    if 'Олег' in member['name'] and 'Бурлуцкий' in member['name']:
        member.update(role='Руководитель', experience_text='Более 8 лет', is_demo=False)
    return member


class Command(BaseCommand):
    help = 'Обновляет данные Олега и условия оплаты на главной, сохраняя остальные тексты и черновики.'

    def add_arguments(self, parser):
        parser.add_argument('--dry-run', action='store_true')
        parser.add_argument('--publish', action='store_true')

    @transaction.atomic
    def handle(self, *args, **options):
        page = HomePage.objects.select_for_update().filter(pk=1).first()
        if not page:
            raise CommandError('Сначала выполните bootstrap_homepage.')

        for section in HomeSection.objects.all():
            fields = ('side_title', 'side_text', 'image_alt', 'title', 'subtitle', 'body')
            changed = {field: corrected_identity(getattr(section, field)) for field in fields
                       if corrected_identity(getattr(section, field)) != getattr(section, field)}
            if changed:
                HomeSection.objects.filter(pk=section.pk).update(**changed)

        for member in TeamMember.objects.all():
            fields = ('name', 'role', 'image_alt', 'description', 'experience_text', 'is_demo')
            original = {field: getattr(member, field) for field in fields}
            updated = update_profile(corrected_identity(original))
            if updated != original:
                TeamMember.objects.filter(pk=member.pk).update(**updated)

        for text in InterfaceText.objects.all():
            value = corrected_identity(text.value)
            if value != text.value:
                InterfaceText.objects.filter(pk=text.pk).update(value=value)

        offer = {key: value for key, value in TEXTS.items()
                 if key.startswith('hero.') or key in ('contact.person_name', 'contact.person_role')}
        for key, value in offer.items():
            InterfaceText.objects.update_or_create(key=key, defaults={'value': value, 'label': key})

        if options['publish'] and page.published_payload:
            original = deepcopy(page.published_payload)
            payload = corrected_identity(original)
            payload['texts'].update(offer)
            payload['team'] = [update_profile(member) for member in payload['team']]
            if payload != original:
                version = publish('update_homepage_offer', restore=payload)
                self.stdout.write(f'Опубликована версия {version}; остальные черновики сохранены.')
            else:
                self.stdout.write('Опубликованные данные уже актуальны.')

        if options['dry_run']:
            transaction.set_rollback(True)
            self.stdout.write('DRY RUN: изменения отменены.')
        else:
            self.stdout.write(self.style.SUCCESS('Профиль Олега и условия оплаты обновлены.'))
