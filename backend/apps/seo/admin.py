from django.contrib import admin
from django.conf import settings
from django.utils.html import format_html
from .routes import ANCHOR_ROUTES
from .models import SEOConfiguration, SEOPage
from apps.site_settings.models import SiteSettings


@admin.register(SEOPage)
class SEOPageAdmin(admin.ModelAdmin):
    list_display = ('path', 'seo_title', 'is_indexable', 'updated_at')
    list_filter = ('is_indexable',)
    search_fields = ('path', 'seo_title', 'seo_description')
    readonly_fields = ('created_at', 'updated_at')
    fieldsets = (
        (None, {'fields': ('path', 'seo_title', 'seo_description')}),
        ('Индексация', {'fields': ('canonical_url', 'is_indexable', 'is_followable')}),
        ('Социальные сети', {'fields': ('og_title', 'og_description', 'og_image')}),
        ('Микроразметка', {'fields': ('schema_type',), 'description':
            'Поддерживаются WebPage, CollectionPage, ContactPage, Service. Тип должен соответствовать содержимому страницы.'}),
        ('Даты', {'fields': ('created_at', 'updated_at')}),
    )

    def get_form(self, request, obj=None, **kwargs):
        form = super().get_form(request, obj, **kwargs)
        form.base_fields['path'].choices = [
            (path, label) for path, label in form.base_fields['path'].choices
            if path not in ANCHOR_ROUTES or obj and obj.path == path
        ]
        form.base_fields['path'].help_text = 'Отзывы, вопросы и контакты — разделы главной. Их метаданные задаются для главной страницы.'
        return form


@admin.register(SEOConfiguration)
class SEOConfigurationAdmin(admin.ModelAdmin):
    readonly_fields = ('environment_status', 'content_status', 'publication_status', 'created_at', 'updated_at')
    fieldsets = (
        ('Готовность к продвижению', {'fields': ('environment_status', 'content_status', 'publication_status')}),
        ('Индексация и название', {'fields': ('indexing_enabled', 'site_name', 'default_description', 'default_og_image')}),
        ('Подтверждение поисковиков', {'fields': ('google_verification', 'yandex_verification')}),
        ('Организация и регион', {'fields': ('organization_name', 'address', 'phone', 'area_served')}),
        ('IndexNow', {'fields': ('indexnow_enabled',), 'description': 'Уведомления отправляются только с основного домена при настроенном ключе и работающем Celery.'}),
        ('Даты', {'fields': ('created_at', 'updated_at')}),
    )

    @admin.display(description='Окружение')
    def environment_status(self, obj):
        production = settings.SITE_URL == 'https://piligrim30.ru'
        indexing = production and (obj.indexing_enabled if obj else True)
        return format_html('{} · {} · ключ IndexNow: {}', settings.SITE_URL,
            'индексация разрешена' if indexing else 'индексация закрыта',
            'задан' if settings.INDEXNOW_KEY else 'не задан')

    @admin.display(description='Что заполнить')
    def content_status(self, obj):
        if not obj:
            return 'Сохраните настройки организации и коды подтверждения поисковиков.'
        missing = [label for field, label in (
            ('organization_name', 'название организации'), ('address', 'адрес'), ('phone', 'телефон'),
            ('google_verification', 'Google Search Console'), ('yandex_verification', 'Яндекс Вебмастер'),
        ) if not getattr(obj, field)]
        return 'Не заполнено: ' + ', '.join(missing) if missing else 'Основные поля заполнены. Проверьте подтверждение и индексацию в кабинетах поисковиков.'

    @admin.display(description='Опубликованный контент')
    def publication_status(self, obj):
        from django.db.models import Q
        from apps.blog.models import BlogPost
        from apps.cases.models import Case
        from apps.pages.models import Page
        from apps.services.models import Service
        rows = []
        for model, label in ((Service, 'Услуги'), (Page, 'Страницы'),
                             (BlogPost, 'Статьи'), (Case, 'Кейсы')):
            published = model.objects.filter(status='published')
            missing = published.filter(Q(seo_title='') | Q(seo_description='')).count()
            rows.append(f'{label}: {published.count()}, без title/description: {missing}')
        site = SiteSettings.objects.first()
        rows.append('Метрика: ' + ('ID задан' if site and site.yandex_metrika_id else 'ID не задан'))
        rows.append('GA4: ' + ('ID задан' if site and site.google_analytics_id else 'ID не задан'))
        return ' · '.join(rows)

    def has_add_permission(self, request):
        return not SEOConfiguration.objects.exists() and super().has_add_permission(request)

    def has_delete_permission(self, request, obj=None):
        return False
