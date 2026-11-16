from django.contrib import admin
from .models import Page
from django.conf import settings
from django.utils.html import format_html
from apps.seo.routes import STATIC_ROUTES, dynamic_path

@admin.register(Page)
class PageAdmin(admin.ModelAdmin):
    list_display = ('title', 'slug', 'status', 'is_indexable', 'created_at')
    list_filter = ('status', 'is_indexable')
    search_fields = ('title', 'slug')
    prepopulated_fields = {'slug': ('title',)}
    readonly_fields = ('created_at', 'updated_at', 'public_link')
    fieldsets = (
        ('Основное', {'fields': ('title', 'slug', 'h1', 'content', 'public_link'),
            'description': 'Опубликованная страница доступна по /slug. Используйте уникальный адрес и добавьте ссылки на неё из статей или меню.'}),
        ('SEO', {'fields': (
            'seo_title', 'seo_description', 'canonical_url', 
            'og_title', 'og_description', 'og_image',
            'is_indexable', 'is_followable', 'schema_type', 'sitemap_priority'
        )}),
        ('Публикация', {'fields': ('status', 'published_at', 'created_at', 'updated_at')}),
    )

    @admin.display(description='Публичная страница')
    def public_link(self, obj):
        if not obj or obj.status != 'published':
            return 'Ссылка появится после публикации.'
        path = '/' + obj.slug
        if path not in STATIC_ROUTES and not dynamic_path(obj.slug):
            return 'Адрес занят служебным маршрутом. Выберите другой slug.'
        return format_html('<a href="{}" target="_blank" rel="noopener">{}</a>', settings.SITE_URL + path, path)
