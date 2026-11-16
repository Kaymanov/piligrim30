from django.db import models
from django.utils.translation import gettext_lazy as _
from core.common.models import TimestampMixin
from django.core.exceptions import ValidationError
from urllib.parse import urlsplit
import posixpath


def internal_path(value):
    return (isinstance(value, str) and value.startswith('/') and not value.startswith('//')
            and not any(ord(char) < 32 or char == '\\' for char in value))

class Redirect(TimestampMixin):
    old_path = models.CharField(max_length=255, db_index=True, verbose_name=_("Старый путь"))
    new_path = models.CharField(max_length=255, verbose_name=_("Новый путь"))
    
    class StatusCode(models.IntegerChoices):
        MOVED_PERMANENTLY = 301, _('301 - Перемещено навсегда')
        FOUND = 302, _('302 - Временно перемещено')

    status_code = models.IntegerField(choices=StatusCode.choices, default=StatusCode.MOVED_PERMANENTLY, verbose_name=_("Код ответа"))
    is_active = models.BooleanField(default=True, verbose_name=_("Активен"))

    class Meta:
        verbose_name = _("Редирект")
        verbose_name_plural = _("Редиректы")
        unique_together = ('old_path', 'is_active')

    def __str__(self):
        return f"{self.old_path} -> {self.new_path} ({self.status_code})"

    def clean(self):
        super().clean()
        old = urlsplit(self.old_path)
        if not internal_path(self.old_path) or old.query or old.fragment:
            raise ValidationError({'old_path': 'Укажите путь /… без домена и параметров.'})
        if not internal_path(self.new_path):
            raise ValidationError({'new_path': 'Укажите внутренний путь /… без внешнего домена.'})
        if posixpath.normpath(urlsplit(self.new_path).path) == posixpath.normpath(old.path):
            raise ValidationError({'new_path': 'Перенаправление на тот же адрес создаёт цикл.'})
