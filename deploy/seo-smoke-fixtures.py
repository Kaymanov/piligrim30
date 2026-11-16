"""Feed to manage.py shell using a disposable /tmp SQLite database only."""
from pathlib import Path
from django.db import connection
from django.core.management import call_command
from apps.pages.models import Page
from apps.services.models import Service
from apps.site_settings.models import SiteSettings
from apps.homepage.models import NavigationLink
from apps.homepage.services import publish

database = Path(connection.settings_dict['NAME']).resolve()
assert connection.vendor == 'sqlite' and database.parent == Path('/tmp')
assert database.name.startswith('piligrim-seo-smoke-') and database.suffix == '.sqlite3'
assert not SiteSettings.objects.exists(), 'Use an empty disposable database'
SiteSettings.objects.create(site_name='SEO smoke office', address='Synthetic address', phone='+79990000000',
                            yandex_metrika_id='12345678', google_analytics_id='G-TEST12345')
call_command('prepare_redesign', publish=True)
call_command('prepare_seo')
NavigationLink.objects.filter(group='header').delete()
NavigationLink.objects.create(group='header', label='SEO smoke service', href='/seo-smoke-service')
publish('seo-smoke-fixture')
Page.objects.create(title='SEO landing', h1='Managed landing H1', slug='seo-smoke-landing',
    content='<p>Managed landing content</p><a href="/seo-smoke-service">Go to service</a><script>throw new Error("unsafe")</script>',
    status='published', seo_title='Managed landing SEO title', seo_description='Managed landing SEO description', schema_type='WebPage')
Page.objects.create(title='Draft landing', slug='seo-smoke-draft')
Service.objects.create(title='Managed service', h1='Managed service H1', slug='seo-smoke-service',
    content='<p>Managed service content</p>', short_description='Managed service introduction',
    seo_title='Managed service SEO title', seo_description='Managed service SEO description',
    status='published', schema_type='Service')
