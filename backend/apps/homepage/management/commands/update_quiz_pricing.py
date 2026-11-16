"""Upgrade debt choices and publish only approved calculator copy."""
from copy import deepcopy

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from apps.homepage.defaults import SECTIONS, TEXTS
from apps.homepage.models import HomePage, HomeSection, InterfaceText, QuizOption, QuizQuestion
from apps.homepage.pricing import DEBT_OPTIONS
from apps.homepage.services import publish

COPY_KEYS = (
    'hero.free_consultation', 'quiz.price_label', 'quiz.price_individual',
    'quiz.price_consultation', 'quiz.eyebrow', 'quiz.guide_title', 'quiz.show_result',
)


class Command(BaseCommand):
    help = 'Обновляет диапазоны долга, калькулятор стоимости и текст бесплатной консультации.'

    def add_arguments(self, parser):
        parser.add_argument('--publish', action='store_true')
        parser.add_argument('--dry-run', action='store_true')

    @transaction.atomic
    def handle(self, *args, **options):
        page = HomePage.objects.select_for_update().filter(pk=1).first()
        question = QuizQuestion.objects.filter(key='debt_amount').first()
        if not page or not question:
            raise CommandError('Сначала выполните bootstrap_homepage.')

        question.options.exclude(code__in=[code for code, _ in DEBT_OPTIONS]).delete()
        for index, (code, label) in enumerate(DEBT_OPTIONS):
            QuizOption.objects.update_or_create(question=question, code=code,
                defaults={'label': label, 'sort_order': index, 'exclusive': False})
        copy = {key: TEXTS[key] for key in COPY_KEYS}
        for key, value in copy.items():
            text, _ = InterfaceText.objects.get_or_create(key=key, defaults={'label': key, 'value': value})
            if text.value != value:
                text.value = value
                text.save(update_fields=['value'])
        quiz = next(section for section in SECTIONS if section['kind'] == 'quiz')
        HomeSection.objects.filter(kind='quiz').update(title=quiz['title'], subtitle=quiz['subtitle'])

        if options['publish'] and page.published_payload:
            original = deepcopy(page.published_payload)
            payload = deepcopy(original)
            debt = next((q for q in payload['questions'] if q['key'] == 'debt_amount'), None)
            if debt is None:
                raise CommandError('В публикации отсутствует вопрос о сумме долга.')
            debt['options'] = [{'code': code, 'label': label, 'exclusive': False} for code, label in DEBT_OPTIONS]
            payload['texts'].update(copy)
            for section in payload['sections']:
                if section['kind'] == 'quiz':
                    section.update(title=quiz['title'], subtitle=quiz['subtitle'])
            if payload != original:
                version = publish('update_quiz_pricing', restore=payload)
                self.stdout.write(f'Опубликована версия {version}; остальные черновики сохранены.')
            else:
                self.stdout.write('Тарифы и тексты уже опубликованы.')

        if options['dry_run']:
            transaction.set_rollback(True)
            self.stdout.write('DRY RUN: изменения отменены.')
        else:
            self.stdout.write(self.style.SUCCESS('Калькулятор и бесплатная консультация обновлены.'))
