from io import StringIO
from contextlib import redirect_stdout
import json
from pathlib import Path
import runpy
import tempfile
from unittest.mock import patch

from django.core.management import call_command
from django.db import connection
from django.db.migrations.executor import MigrationExecutor
from django.test import TransactionTestCase


class ExistingDatabaseUpgradeTests(TransactionTestCase):
    """Rehearse the actual VPS migration baseline using synthetic editorial data."""

    def test_upgrade_preserves_existing_columns_and_initializes_design_once(self):
        executor = MigrationExecutor(connection)
        latest = executor.loader.graph.leaf_nodes()
        try:
            executor.migrate([('homepage', None), ('leads', '0001_initial'), ('site_settings', '0001_initial')])
            executor = MigrationExecutor(connection)
            old_apps = executor.loader.project_state(list(executor.loader.applied_migrations)).apps
            fixtures = {
                'pages.Page': {'title': 'Существующий документ', 'slug': 'privacy-policy', 'content': '<p>Исходный документ</p>'},
                'services.Service': {'title': 'Существующая услуга', 'slug': 'spisanie-dolgov', 'content': '<p>Исходная услуга</p>'},
                'blog.BlogPost': {'title': 'Существующая статья', 'slug': 'keep-article', 'content': '<p>Текст статьи</p>'},
                'cases.Case': {'title': 'Существующий кейс', 'slug': 'keep-case', 'result': '<p>Результат</p>'},
                'reviews.Review': {'author_name': 'Тестовый клиент', 'text': 'Существующий отзыв'},
                'faq.FAQ': {'question': 'Существующий вопрос?', 'answer': '<p>Ответ</p>'},
                'leads.Lead': {'phone': '+79990001122', 'name': 'Существующая заявка'},
                'site_settings.SiteSettings': {'site_name': 'Существующее название', 'phone': '', 'email': '', 'address': 'Существующий адрес'},
            }
            snapshots = {}
            for label, values in fixtures.items():
                model = old_apps.get_model(label)
                record = model.objects.create(**values)
                snapshots[label] = model.objects.values().get(pk=record.pk)

            script = Path(__file__).resolve().parents[3] / 'deploy/data-fingerprint.py'
            output = StringIO()
            with patch('sys.argv', [str(script)]), redirect_stdout(output):
                runpy.run_path(str(script))
            baseline = output.getvalue()

            MigrationExecutor(connection).migrate(latest)
            call_command('prepare_redesign', publish=True, dry_run=True, stdout=StringIO())
            from .models import HomePage
            self.assertFalse(HomePage.objects.exists())
            call_command('prepare_redesign', publish=True, stdout=StringIO())
            with tempfile.NamedTemporaryFile(mode='w+', suffix='.json') as saved:
                saved.write(baseline)
                saved.flush()
                output = StringIO()
                with patch('sys.argv', [str(script), '--baseline', saved.name]), redirect_stdout(output):
                    runpy.run_path(str(script))
                self.assertTrue(json.loads(output.getvalue())['comparison']['passed'])
            from django.apps import apps
            for label, expected in snapshots.items():
                with self.subTest(model=label):
                    actual = apps.get_model(label).objects.values(*expected.keys()).get(pk=expected['id'])
                    self.assertEqual(actual, expected)
            self.assertEqual(HomePage.objects.get(pk=1).version, 1)
            call_command('prepare_redesign', publish=True, stdout=StringIO())
            self.assertEqual(HomePage.objects.get(pk=1).version, 1)
            # A code-only rollback must still be able to accept new leads after
            # the additive columns exist in PostgreSQL.
            rollback_lead = old_apps.get_model('leads.Lead').objects.create(phone='+79990003344')
            new_lead = apps.get_model('leads.Lead').objects.get(pk=rollback_lead.pk)
            self.assertEqual(new_lead.contact_method, 'phone')
            self.assertEqual(new_lead.quiz_answers, {})
        finally:
            MigrationExecutor(connection).migrate(latest)
