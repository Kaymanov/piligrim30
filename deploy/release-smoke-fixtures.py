"""Synthetic fixtures for isolated release-smoke DB only; never run against the VPS DB."""
from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.management import call_command
from apps.services.models import Service
from apps.pages.models import Page
from apps.homepage.models import HomeSection
from apps.homepage.services import publish
from apps.homepage.defaults import SECTIONS
from apps.seo.models import SEOPage
from apps.redirects.models import Redirect

assert settings.DATABASES['default']['NAME'] == 'piligrim_release_test'
assert settings.DATABASES['default']['HOST'] in ('localhost', '127.0.0.1')
assert str(settings.DATABASES['default']['PORT']) == '55445'
call_command('prepare_redesign', publish=True)
user, _ = get_user_model().objects.get_or_create(username='release-audit', defaults={'email':'release@example.test','is_staff':True,'is_superuser':True})
user.set_password('local-release-test-only'); user.save()
HomeSection.objects.filter(key='hero').update(body=SECTIONS[0]['body'])
publish('reset synthetic smoke fixture')
SEOPage.objects.filter(path='/spisanie-dolgov').delete()
Redirect.objects.filter(old_path='/legacy-release-check').delete()
Service.objects.update_or_create(slug='spisanie-dolgov', defaults=dict(title='CMS service before', h1='CMS H1 before',
    short_description='CMS introduction before', content='<p>CMS body before</p>',
    status='published', seo_title='SEO before', seo_description='SEO description before', schema_type='LegalService'))
Page.objects.update_or_create(slug='privacy-policy', defaults=dict(title='CMS document before',
    h1='CMS document H1 before', content='<p>CMS legal body before</p>', status='published'))
print('Synthetic release fixtures ready')
