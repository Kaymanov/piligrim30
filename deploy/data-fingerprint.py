"""Read-only data comparison across additive migrations.

Run with backend as working directory. --baseline BEFORE.json hashes the original
columns only, so added Lead/SiteSettings fields do not cause false data-loss alarms.
No row values, passwords, or database connection strings are written to output.
"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import sys

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
import django
django.setup()
from django.conf import settings
from django.db import connection

parser = argparse.ArgumentParser()
parser.add_argument('--baseline', type=Path)
args = parser.parse_args()
baseline = json.loads(args.baseline.read_text()) if args.baseline else None
if baseline and (baseline.get('version') != 2 or baseline.get('vendor') != connection.vendor):
    raise ValueError('Create the baseline with this script against the same database vendor')
result = {'version': 2, 'vendor': connection.vendor, 'tables': {}, 'media': {}}
with connection.cursor() as cursor:
    for table in connection.introspection.table_names():
        name = connection.ops.quote_name(table)
        available = [field.name for field in connection.introspection.get_table_description(cursor, table)]
        previous = baseline['tables'].get(table) if baseline else None
        columns = previous['columns'] if previous else available
        if not set(columns).issubset(available):
            raise ValueError(f'Original columns disappeared from {table}')
        projection = ', '.join(connection.ops.quote_name(column) for column in columns)
        order = connection.ops.quote_name('id' if 'id' in columns else columns[0])
        cursor.execute(f'SELECT {projection} FROM {name} ORDER BY {order}')
        digest = hashlib.sha256()
        count = 0
        while rows := cursor.fetchmany(1000):
            for row in rows:
                encoded = json.dumps(row, sort_keys=True, ensure_ascii=False, default=str, separators=(',', ':'))
                digest.update(encoded.encode() + b'\n')
                count += 1
        result['tables'][table] = {'columns': columns, 'rows': count, 'sha256': digest.hexdigest()}
media = Path(settings.MEDIA_ROOT)
for path in sorted(media.rglob('*')):
    if path.is_file() and not path.is_symlink():
        result['media'][str(path.relative_to(media))] = hashlib.sha256(path.read_bytes()).hexdigest()
if baseline:
    # Django legitimately adds migration/content-type/permission records. Business
    # tables and existing media must remain identical until the site reopens.
    metadata = {'django_migrations', 'django_content_type', 'auth_permission'}
    changed = [table for table, previous in baseline['tables'].items()
               if table not in metadata and result['tables'].get(table) != previous]
    media_changed = result['media'] != baseline['media']
    result['comparison'] = {'changed_tables': changed, 'media_changed': media_changed,
                            'passed': not changed and not media_changed}
    print(json.dumps(result, sort_keys=True))
    if changed or media_changed:
        sys.exit(1)
else:
    print(json.dumps(result, sort_keys=True))
