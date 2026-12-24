from django.core.exceptions import ValidationError
from django.core.validators import MaxValueValidator
from django.db import models
from .icons import ICON_CHOICES


ACTION_CHOICES = [('', 'Без действия'), ('lead', 'Форма консультации'), ('quiz', 'Квиз'),
                  ('chat', 'ИИ-юрист'), ('phone', 'Позвонить'), ('max', 'MAX'),
                  ('email', 'Электронная почта'), ('link', 'Ссылка')]


def validate_link(value):
    if value and not (value.startswith('/') and not value.startswith('//') or value.startswith('https://')):
        raise ValidationError('Используйте внутренний путь /… или полную ссылку https://…')


class HomePage(models.Model):
    title = models.CharField('Название в админке', max_length=100, default='Главная страница')
    version = models.PositiveIntegerField('Опубликованная версия', default=0, editable=False)
    published_payload = models.JSONField(default=dict, editable=False)
    published_at = models.DateTimeField('Опубликовано', null=True, editable=False)

    class Meta:
        verbose_name = 'Главная страница'
        verbose_name_plural = 'Главная страница'
        permissions = [('publish_homepage', 'Может публиковать главную страницу')]

    def save(self, *args, **kwargs):
        self.pk = 1
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title


class ImageFields(models.Model):
    image = models.ImageField('Изображение', upload_to='homepage/', blank=True)
    image_path = models.CharField('Изображение из ресурсов проекта', max_length=250, blank=True,
                                 help_text='Например /images/team/oleg-portrait.webp. Загрузка выше имеет приоритет.')
    image_alt = models.CharField('Описание изображения', max_length=250, blank=True)
    image_position = models.CharField('Кадрирование', max_length=40, default='50% 50%',
                                     help_text='Положение центра: например 50% 25%.')

    class Meta:
        abstract = True

    def clean(self):
        super().clean()
        import re
        if self.image_path and (not self.image_path.startswith('/images/') or '..' in self.image_path):
            raise ValidationError({'image_path': 'Допустим только путь внутри /images/.'})
        if not re.fullmatch(r'(?:100|\d{1,2})% (?:100|\d{1,2})%', self.image_position):
            raise ValidationError({'image_position': 'Формат: 50% 25%, значения от 0 до 100.'})


class HomeSection(ImageFields):
    KINDS = [('hero', 'Первый экран'), ('mortgage', 'Банкротство с ипотекой'),
             ('problems', 'Когда обратиться'), ('team', 'Юристы'),
             ('debts', 'Виды долгов'), ('cases', 'Кейсы'), ('timeline', 'Этапы работы'),
             ('quiz', 'Квиз'), ('ai', 'ИИ-помощник'), ('reviews', 'Отзывы'),
             ('faq', 'Частые вопросы'), ('posts', 'Полезные материалы'), ('contacts', 'Контакты')]
    page = models.ForeignKey(HomePage, on_delete=models.CASCADE, related_name='sections', default=1)
    key = models.SlugField('Ключ секции / якорь', unique=True, help_text='Постоянный ключ, не меняйте после публикации.')
    kind = models.CharField('Тип', max_length=20, choices=KINDS)
    title = models.CharField('Заголовок', max_length=250)
    subtitle = models.TextField('Подзаголовок', blank=True)
    body = models.TextField('Текст / пояснение', blank=True)
    footnote = models.TextField('Примечание / примерные сроки', blank=True)
    side_title = models.CharField('Заголовок бокового блока', max_length=150, blank=True)
    side_text = models.TextField('Текст бокового блока', blank=True)
    image_mobile = models.ImageField('Фото для телефона (необязательно)', upload_to='homepage/', blank=True)
    cta_label = models.CharField('Основная кнопка', max_length=100, blank=True)
    cta_action = models.CharField('Действие', choices=ACTION_CHOICES, max_length=15, blank=True)
    cta_href = models.CharField('Адрес ссылки', max_length=400, blank=True, validators=[validate_link])
    secondary_label = models.CharField('Вторая кнопка', max_length=100, blank=True)
    secondary_action = models.CharField('Действие второй кнопки', choices=ACTION_CHOICES, max_length=15, blank=True)
    secondary_href = models.CharField('Адрес второй ссылки', max_length=400, blank=True, validators=[validate_link])
    sort_order = models.PositiveIntegerField('Порядок', default=0)
    enabled = models.BooleanField('Показывать', default=True)

    class Meta:
        ordering = ['sort_order', 'id']
        verbose_name = 'Секция главной'
        verbose_name_plural = 'Секции главной'

    def __str__(self):
        return self.title


class SectionItem(ImageFields):
    section = models.ForeignKey(HomeSection, related_name='items', on_delete=models.CASCADE)
    title = models.CharField('Название', max_length=250)
    text = models.TextField('Краткое описание', blank=True)
    details = models.TextField('Подробности', blank=True)
    duration_label = models.CharField('Ориентировочный интервал', max_length=80, blank=True)
    icon = models.CharField('Иконка', choices=ICON_CHOICES, max_length=100, blank=True)
    sort_order = models.PositiveIntegerField('Порядок', default=0)

    class Meta:
        ordering = ['sort_order', 'id']
        verbose_name = 'Пункт секции'
        verbose_name_plural = 'Пункты секции'

    def __str__(self):
        return self.title


class TeamMember(ImageFields):
    name = models.CharField('Имя и фамилия', max_length=150)
    role = models.CharField('Должность', max_length=150)
    description = models.TextField('Описание', blank=True)
    experience_text = models.CharField('Стаж работы', max_length=100, blank=True)
    education = models.TextField('Образование', blank=True)
    specialization_one = models.CharField('Первое направление', max_length=180, blank=True)
    specialization_two = models.CharField('Второе направление', max_length=180, blank=True)
    button_label = models.CharField('Подпись кнопки', max_length=100, default='Записаться на консультацию')
    sort_order = models.PositiveIntegerField('Порядок', default=0)
    published = models.BooleanField('Показывать в команде', default=True)
    is_demo = models.BooleanField('Биография требует уточнения', default=True,
                                  help_text='Фото Олега реальное с ретушью; стаж/образование временные. Уточните перед публикацией.')

    class Meta:
        ordering = ['sort_order', 'id']
        verbose_name = 'Сотрудник'
        verbose_name_plural = 'Юристы'

    def __str__(self):
        return self.name


class Selection(models.Model):
    section = models.ForeignKey(HomeSection, on_delete=models.CASCADE, related_name='selections')
    post = models.ForeignKey('blog.BlogPost', on_delete=models.CASCADE, null=True, blank=True, verbose_name='Статья')
    case = models.ForeignKey('cases.Case', on_delete=models.CASCADE, null=True, blank=True, verbose_name='Кейс')
    review = models.ForeignKey('reviews.Review', on_delete=models.CASCADE, null=True, blank=True, verbose_name='Отзыв')
    faq = models.ForeignKey('faq.FAQ', on_delete=models.CASCADE, null=True, blank=True, verbose_name='Вопрос')
    sort_order = models.PositiveIntegerField('Порядок', default=0)

    class Meta:
        ordering = ['sort_order', 'id']
        verbose_name = 'Выбранная запись'
        verbose_name_plural = 'Подборка существующих записей'
        constraints = [models.CheckConstraint(condition=(
            models.Q(post__isnull=False, case__isnull=True, review__isnull=True, faq__isnull=True) |
            models.Q(post__isnull=True, case__isnull=False, review__isnull=True, faq__isnull=True) |
            models.Q(post__isnull=True, case__isnull=True, review__isnull=False, faq__isnull=True) |
            models.Q(post__isnull=True, case__isnull=True, review__isnull=True, faq__isnull=False)
        ), name='homepage_selection_exactly_one')]

    def clean(self):
        super().clean()
        chosen = [k for k in ('post', 'case', 'review', 'faq') if getattr(self, f'{k}_id')]
        expected = {'posts': 'post', 'cases': 'case', 'reviews': 'review', 'faq': 'faq'}.get(self.section.kind)
        if len(chosen) != 1 or chosen[0] != expected:
            raise ValidationError('Выберите одну запись, соответствующую типу секции.')
        record = getattr(self, chosen[0])
        visible = record.status == 'published' if chosen[0] in ('post', 'case') else record.is_published
        if not visible:
            raise ValidationError('Для главной выберите опубликованную запись.')


class InterfaceText(models.Model):
    key = models.CharField('Постоянный ключ', max_length=100, unique=True)
    label = models.CharField('Назначение текста', max_length=180)
    value = models.TextField('Текст')

    class Meta:
        ordering = ['key']
        verbose_name = 'Текст интерфейса'
        verbose_name_plural = 'Тексты кнопок, форм и чата'

    def __str__(self):
        return self.label


class NavigationLink(models.Model):
    group = models.CharField('Группа', choices=[('header', 'Шапка'), ('services', 'Услуги'),
                             ('info', 'Информация'), ('legal', 'Документы')], max_length=20)
    label = models.CharField('Название', max_length=100)
    href = models.CharField('Ссылка', max_length=300, validators=[validate_link])
    sort_order = models.PositiveIntegerField('Порядок', default=0)

    class Meta:
        ordering = ['sort_order', 'id']
        verbose_name = 'Пункт меню'
        verbose_name_plural = 'Шапка и меню подвала'


class QuizQuestion(models.Model):
    key = models.SlugField('Код вопроса', unique=True, help_text='Не менять: используется в ответах и правилах.')
    title = models.CharField('Вопрос', max_length=250)
    hint = models.TextField('Подсказка', blank=True)
    multiple = models.BooleanField('Можно выбрать несколько ответов', default=False)
    sort_order = models.PositiveIntegerField('Порядок', default=0)

    class Meta:
        ordering = ['sort_order', 'id']
        verbose_name = 'Вопрос квиза'
        verbose_name_plural = 'Квиз: вопросы'

    def __str__(self):
        return self.title


class QuizOption(models.Model):
    question = models.ForeignKey(QuizQuestion, related_name='options', on_delete=models.CASCADE)
    code = models.SlugField('Код ответа')
    label = models.CharField('Подпись', max_length=180)
    exclusive = models.BooleanField('Исключает другие варианты', default=False)
    sort_order = models.PositiveIntegerField('Порядок', default=0)

    class Meta:
        ordering = ['sort_order', 'id']
        constraints = [models.UniqueConstraint(fields=['question', 'code'], name='unique_quiz_option_code')]


class HomeRevision(models.Model):
    version = models.PositiveIntegerField('Версия', unique=True)
    payload = models.JSONField(editable=False)
    created_at = models.DateTimeField('Дата', auto_now_add=True)
    author = models.CharField('Редактор', max_length=150, blank=True)

    class Meta:
        ordering = ['-version']
        verbose_name = 'Опубликованная версия'
        verbose_name_plural = 'История публикаций главной'
