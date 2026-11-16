"""Explicit local preview only: never used by Docker/production settings."""
import os
from .test_settings import *  # noqa: F403
DEBUG = True
DATABASES = {'default': {'ENGINE': 'django.db.backends.sqlite3', 'NAME': os.environ.get('PILIGRIM_DEV_DB', '/tmp/piligrim-redesign-dev.sqlite3')}}
MEDIA_ROOT = os.environ.get('PILIGRIM_DEV_MEDIA', '/tmp/piligrim-redesign-media')
SESSION_ENGINE = 'django.contrib.sessions.backends.db'
SESSION_COOKIE_SECURE = False
CSRF_COOKIE_SECURE = False
CORS_ALLOWED_ORIGINS = ['http://localhost:3100', 'http://127.0.0.1:3100', 'http://localhost:3000', 'http://127.0.0.1:3000']
CSRF_TRUSTED_ORIGINS = CORS_ALLOWED_ORIGINS
SITE_URL = os.environ.get('PILIGRIM_DEV_SITE_URL', 'http://localhost:3000')
