"""Install approved portraits without publishing unrelated editorial drafts.

Run from backend with Django's environment; preview by default, --apply to save.
Only image fields on the two named team records and their published copies change.
"""
import argparse
from copy import deepcopy
import os

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
import django
django.setup()

from django.db import transaction
from apps.homepage.models import HomePage, TeamMember
from apps.homepage.services import publish

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--apply', action='store_true')
args = parser.parse_args()

PORTRAITS = {
    'Алексей': '/images/team/alexey-portrait-lavender-20261118.webp',
    'Михаил': '/images/team/mikhail-portrait-lavender-20261118.webp',
}

with transaction.atomic():
    page = HomePage.objects.select_for_update().get(pk=1)
    payload = deepcopy(page.published_payload)
    if not payload or not payload.get('team'):
        raise ValueError('Expected an existing published homepage with a team.')
    for first_name, path in PORTRAITS.items():
        matches = [member for member in TeamMember.objects.select_for_update().all()
                   if first_name in member.name.split()]
        if len(matches) != 1:
            raise ValueError(f'Expected exactly one team member named {first_name}.')
        member = matches[0]
        copies = [item for item in payload['team'] if item['id'] == member.pk]
        if len(copies) != 1:
            raise ValueError(f'{first_name} is missing from the published team.')
        fields = {'image': path, 'image_alt': f'{member.name} — юрист Правового Пилигрима',
                  'image_position': '50% 0%'}
        TeamMember.objects.filter(pk=member.pk).update(
            image='', image_path=path, image_alt=fields['image_alt'],
            image_position=fields['image_position'])
        copies[0].update(fields)
        print(f'{member.name}: {path}')
    if payload != page.published_payload:
        version = publish('update-team-portraits-20261118', restore=payload)
        print(f'Homepage version: {version}')
    else:
        print('Published portraits are already current.')
    if not args.apply:
        transaction.set_rollback(True)
        print('DRY RUN: rolled back. Pass --apply to save.')
