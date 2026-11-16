from django.conf import settings
from django.contrib import admin, messages
from django.core import signing
from django.core.exceptions import ValidationError
from django.shortcuts import redirect
from django.urls import path, reverse
from django.utils.html import format_html
from .models import (HomePage, HomeSection, SectionItem, TeamMember, Selection,
                     InterfaceText, NavigationLink, QuizQuestion, QuizOption, HomeRevision)
from .services import publish


@admin.register(HomePage)
class HomePageAdmin(admin.ModelAdmin):
    list_display = ('title', 'version', 'published_at', 'preview_link')
    readonly_fields = ('version', 'published_at', 'preview_link', 'publish_link')
    fields = ('title', 'version', 'published_at', 'preview_link', 'publish_link')
    actions = ['publish_selected']

    def has_add_permission(self, request):
        return not HomePage.objects.exists() and super().has_add_permission(request)

    def has_delete_permission(self, request, obj=None):
        return False

    @admin.display(description='Предпросмотр')
    def preview_link(self, obj):
        return format_html('<a href="{}">Открыть черновик (ссылка на 15 минут)</a>', reverse('admin:homepage_preview'))

    @admin.display(description='Публикация')
    def publish_link(self, obj):
        return 'Сохранения секций — черновик. Для публикации выберите главную в списке и действие «Опубликовать».'

    def get_urls(self):
        return [path('preview/', self.admin_site.admin_view(self.open_preview), name='homepage_preview')] + super().get_urls()

    def open_preview(self, request):
        if not self.has_view_permission(request):
            from django.core.exceptions import PermissionDenied
            raise PermissionDenied
        token = signing.dumps(request.user.pk, salt='homepage-preview')
        return redirect(f'{settings.SITE_URL.rstrip("/")}/preview?token={token}')

    @admin.action(description='Опубликовать текущий черновик')
    def publish_selected(self, request, queryset):
        if not request.user.has_perm('homepage.publish_homepage'):
            self.message_user(request, 'Нет права публикации.', messages.ERROR)
            return
        try:
            version = publish(request.user.get_username())
            self.message_user(request, f'Опубликована версия {version}. Изменения видны после обновления страницы, без сборки.')
        except ValidationError as exc:
            self.message_user(request, '; '.join(exc.messages), messages.ERROR)


class ItemInline(admin.StackedInline):
    model = SectionItem
    extra = 0


class SelectionInline(admin.TabularInline):
    model = Selection
    extra = 0
    autocomplete_fields = ('post', 'case', 'review', 'faq')


@admin.register(HomeSection)
class HomeSectionAdmin(admin.ModelAdmin):
    list_display = ('title', 'kind', 'sort_order', 'enabled', 'image_preview')
    list_editable = ('sort_order', 'enabled')
    list_filter = ('kind', 'enabled')
    search_fields = ('title', 'key')
    inlines = [ItemInline, SelectionInline]
    readonly_fields = ('image_preview',)

    def get_readonly_fields(self, request, obj=None):
        return ('image_preview', 'key', 'kind') if obj else ('image_preview',)

    def get_inlines(self, request, obj=None):
        if not obj:
            return []
        if obj.kind in ('hero', 'problems', 'debts', 'timeline'):
            return [ItemInline]
        return [SelectionInline] if obj.kind in ('cases', 'reviews', 'faq', 'posts') else []

    def get_fieldsets(self, request, obj=None):
        used = {
            'hero': ('title', 'subtitle', 'body', 'footnote', 'side_title', 'side_text'),
            'problems': ('title', 'subtitle', 'side_title', 'side_text'),
            'team': ('title', 'subtitle', 'side_title'),
            'debts': ('title', 'body', 'footnote'),
            'cases': ('title', 'subtitle', 'side_title', 'side_text'),
            'timeline': ('title', 'subtitle', 'body', 'footnote'),
            'quiz': ('title', 'subtitle'),
            'ai': ('title', 'body', 'footnote'),
            'faq': ('title', 'subtitle', 'side_title', 'side_text'),
            'contacts': ('title', 'subtitle', 'side_title', 'side_text'),
        }
        kind = obj.kind if obj else ''
        groups = [
            ('Секция — сохранение создаёт черновик', {'fields': ('page', 'key', 'kind', 'enabled', 'sort_order')}),
            ('Тексты', {'fields': used.get(kind, ('title', 'subtitle'))}),
            ('Изображение', {'fields': ('image_preview', 'image', 'image_path', 'image_alt', 'image_position')}),
        ]
        if kind == 'hero':
            groups[-1][1]['fields'] += ('image_mobile',)
        if kind not in ('quiz', 'contacts'):
            groups.append(('Основное действие', {'fields': ('cta_label', 'cta_action', 'cta_href')}))
        if kind in ('hero', 'team', 'faq', 'cases'):
            groups.append(('Второе действие', {'fields': ('secondary_label', 'secondary_action', 'secondary_href')}))
        return groups

    @admin.display(description='Картинка')
    def image_preview(self, obj):
        if not obj:
            return '—'
        url = obj.image.url if obj.image else settings.SITE_URL.rstrip('/') + obj.image_path if obj.image_path else ''
        return format_html('<img src="{}" alt="" style="width:100px;height:75px;object-fit:contain">', url) if url else '—'



@admin.register(TeamMember)
class TeamMemberAdmin(admin.ModelAdmin):
    list_display = ('name', 'role', 'sort_order', 'published', 'is_demo')
    list_editable = ('sort_order', 'published', 'is_demo')
    search_fields = ('name',)

    def has_delete_permission(self, request, obj=None):
        return False  # Archive via published=False; old leads and snapshots retain identity.


@admin.register(InterfaceText)
class InterfaceTextAdmin(admin.ModelAdmin):
    list_display = ('label', 'key', 'value')
    search_fields = ('label', 'key', 'value')

    def get_readonly_fields(self, request, obj=None):
        return ('key',) if obj else ()


@admin.register(NavigationLink)
class NavigationLinkAdmin(admin.ModelAdmin):
    list_display = ('label', 'href', 'group', 'sort_order')
    list_filter = ('group',)
    list_editable = ('sort_order',)


class OptionInline(admin.TabularInline):
    model = QuizOption
    extra = 0

    def get_readonly_fields(self, request, obj=None):
        return ('code',) if obj else ()


@admin.register(QuizQuestion)
class QuizQuestionAdmin(admin.ModelAdmin):
    list_display = ('title', 'key', 'multiple', 'sort_order')
    inlines = [OptionInline]

    def get_readonly_fields(self, request, obj=None):
        return ('key', 'multiple') if obj else ()


@admin.register(HomeRevision)
class HomeRevisionAdmin(admin.ModelAdmin):
    list_display = ('version', 'created_at', 'author')
    readonly_fields = ('version', 'created_at', 'author')
    exclude = ('payload',)
    actions = ['restore_selected']

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False

    @admin.action(description='Вернуть выбранную версию как новую публикацию')
    def restore_selected(self, request, queryset):
        if queryset.count() != 1 or not request.user.has_perm('homepage.publish_homepage'):
            self.message_user(request, 'Выберите одну версию; нужно право публикации.', messages.ERROR)
            return
        version = publish(request.user.get_username(), restore=queryset.first().payload)
        self.message_user(request, f'Восстановлено как версия {version}. Черновик и связанные статьи не перезаписаны.')
