from django.db import models
from django.utils.translation import gettext_lazy as _
from django.core.exceptions import ValidationError
from django.core.validators import RegexValidator

class SiteSettings(models.Model):
    site_name = models.CharField(max_length=150, default="Правовой Пилигрим", verbose_name=_("Название сайта"))
    new_year_decor = models.BooleanField("Новогодний декор", default=True, db_default=True,
        help_text="Ветки ели и снежинки на главной странице на широких экранах.")
    phone = models.CharField(max_length=50, blank=True, verbose_name=_("Телефон"))
    email = models.EmailField(blank=True, verbose_name=_("Email"))
    address = models.TextField(blank=True, verbose_name=_("Адрес"))
    working_hours = models.TextField(blank=True, verbose_name=_("Режим работы"))
    company_details = models.TextField(blank=True, verbose_name=_("Реквизиты компании"))
    
    subtitle = models.CharField("Подпись бренда", max_length=150, default="юридический кабинет · Астрахань", db_default="юридический кабинет · Астрахань")
    logo = models.ImageField("Логотип", upload_to="settings/", blank=True, default='', db_default='')
    max_url = models.URLField("MAX", blank=True, default='', db_default='')
    map_constructor_id = models.CharField("ID конструктора Яндекс Карты", max_length=120, blank=True, default='', db_default='')
    route_url = models.URLField("Ссылка маршрута", blank=True, default='', db_default='')
    yandex_reviews_url = models.URLField("Отзывы на Яндекс", blank=True, default='', db_default='')
    twogis_reviews_url = models.URLField("Отзывы на 2ГИС", blank=True, default='', db_default='')

    telegram = models.URLField(blank=True, verbose_name=_("Telegram"))
    whatsapp = models.URLField(blank=True, verbose_name=_("WhatsApp"))
    
    yandex_metrika_id = models.CharField(max_length=50, blank=True, verbose_name=_("ID Яндекс Метрики"),
        validators=[RegexValidator(r'^[1-9][0-9]{0,19}$', 'Введите числовой ID счётчика, без HTML.')],
        help_text='Только номер. Скрипт подключается автоматически на основном домене; на тестовом отключён.')
    google_analytics_id = models.CharField(max_length=50, blank=True, verbose_name=_("ID Google Analytics"),
        validators=[RegexValidator(r'^G-[A-Z0-9]+$', 'Введите Measurement ID GA4 в формате G-…, без HTML.')],
        help_text='Measurement ID GA4. Для переходов без перезагрузки включите просмотры по истории браузера в GA4.')

    class Meta:
        verbose_name = _("Настройки сайта")
        verbose_name_plural = _("Настройки сайта")

    def save(self, *args, **kwargs):
        if not self.pk and SiteSettings.objects.exists():
            raise ValidationError('Может быть только одна запись с настройками сайта')
        return super().save(*args, **kwargs)

    def __str__(self):
        return self.site_name
