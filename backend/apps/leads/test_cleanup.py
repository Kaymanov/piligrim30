from datetime import timedelta
from io import StringIO

from django.core.management import call_command
from django.core.management.base import CommandError
from django.test import TestCase
from django.utils import timezone

from .models import Lead


class LegacyLeadCleanupTests(TestCase):
    def test_default_is_read_only_and_apply_keeps_new_leads(self):
        cutoff = timezone.now() - timedelta(minutes=1)
        old = Lead.objects.create(phone='+79990000001')
        recent = Lead.objects.create(phone='+79990000002')
        Lead.objects.filter(pk=old.pk).update(created_at=cutoff - timedelta(days=1))
        call_command('clear_legacy_leads', before=cutoff.isoformat(), stdout=StringIO())
        self.assertEqual(Lead.objects.count(), 2)
        call_command('clear_legacy_leads', before=cutoff.isoformat(), apply=True, stdout=StringIO())
        self.assertFalse(Lead.objects.filter(pk=old.pk).exists())
        self.assertTrue(Lead.objects.filter(pk=recent.pk).exists())

    def test_future_and_ambiguous_cutoffs_are_rejected(self):
        for cutoff in ('2026-01-01', (timezone.now() + timedelta(days=1)).isoformat()):
            with self.subTest(cutoff=cutoff), self.assertRaises(CommandError):
                call_command('clear_legacy_leads', before=cutoff, apply=True, stdout=StringIO())
