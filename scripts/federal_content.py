"""One-time content release. Run via manage.py shell on the test database."""
from copy import deepcopy
from django.db import transaction
from django.utils import timezone
from apps.seo.models import SEOConfiguration, SEOPage
from apps.homepage.models import HomePage, HomeSection, InterfaceText, NavigationLink
from apps.homepage.services import publish
from apps.site_settings.models import SiteSettings
from apps.services.models import Service
from apps.pages.models import Page
from apps.blog.models import BlogPost
from apps.cases.models import Case

metadata = {
  "/": [
    "Банкротство физических лиц по всей России — Правовой Пилигрим",
    "Помогаем пройти банкротство и разобраться с долгами из любого региона России. Всю процедуру можно пройти дистанционно, без поездок в офис."
  ],
  "/bankrotstvo-fizicheskih-lic": [
    "Банкротство физических лиц — этапы, документы и стоимость",
    "Узнайте, как проходит банкротство физического лица, какие документы понадобятся и от чего зависит стоимость. Консультируем дистанционно по всей России."
  ],
  "/spisanie-dolgov": [
    "Освобождение от долгов через банкротство — Правовой Пилигрим",
    "Разберём долги по кредитам, картам и микрозаймам. Объясним, от каких обязательств можно освободиться в вашей ситуации. Работаем по всей России."
  ],
  "/bankrotstvo-pod-klyuch": [
    "Банкротство под ключ по всей России — стоимость и рассрочка",
    "Сопровождаем дело от подготовки документов до завершения процедуры. В офис приезжать не нужно. Узнайте стоимость услуг и условия рассрочки."
  ],
  "/kollektory": [
    "Защита от коллекторов — помощь юриста по всей России",
    "Поможем оценить действия коллекторов, собрать подтверждения нарушений и подготовить жалобу. Консультируем дистанционно во всех регионах России."
  ],
  "/services": [
    "Юридические услуги по всей России — Правовой Пилигрим",
    "Помогаем с семейными, жилищными, трудовыми и наследственными спорами. Консультируем дистанционно, готовим документы и представляем интересы в суде."
  ],
  "/blog": [
    "Статьи о банкротстве и защите прав заёмщиков — Правовой Пилигрим",
    "Статьи юристов «Правового Пилигрима» о банкротстве физических лиц, кредитах и защите от коллекторов. Разборы ситуаций и изменений в законодательстве."
  ],
  "/yuridicheskie-uslugi": [
    "Помощь юриста дистанционно — Правовой Пилигрим",
    "Консультации для жителей всех регионов России. Поможем разобраться в споре, определить порядок действий и подготовить документы."
  ],
  "/blog/kakie-dolgi-mozhno-spisat": [
    "От каких долгов можно освободиться при банкротстве?",
    "Разбираем кредиты, займы, долги по ЖКХ и налогам. Какие обязательства могут сохраниться после завершения процедуры?"
  ],
  "/blog/chto-delat-esli-nechem-platit-kredit": [
    "Что делать, если нечем платить кредит?",
    "Разбираем варианты действий при сложностях с выплатой кредита. Реструктуризация, кредитные каникулы и банкротство."
  ],
  "/cases/spisanie-dolga-780000": [
    "",
    "Реальный кейс банкротства в Астрахани: освобождение от долгов на сумму 780 000 ₽ по трём кредитам за 8 месяцев. Как это было — рассказывают юристы."
  ],
  "/cases/spisanie-dolga-560000": [
    "",
    "Кейс банкротства в Астрахани: освобождение от долгов на сумму 560 000 ₽ по делу пенсионерки за 7 месяцев, защитили пенсию от удержаний. Подробности дела."
  ],
  "/cases/spisanie-dolga-450000": [
    "",
    "Кейс банкротства в Астрахани: освобождение от долгов на сумму 450 000 ₽ по пяти микрозаймам и кредитным картам за 6 месяцев. Прекратили удержания."
  ],
  "/cases/spisanie-dolga-1200000": [
    "",
    "Кейс банкротства в Астрахани: освобождение от долгов на сумму 1 200 000 ₽, сохранили единственное жильё и сняли аресты со счетов за 10 месяцев."
  ]
}

slug = 'bankrotstvo-v-astrahani'
regional = 'Банкротство физических лиц в Астрахани'
content = """
<p>В Астрахани можно встретиться с юристом лично или пройти всю процедуру дистанционно. Если удобнее начать с телефонного разговора, позвоните по номеру <a href="tel:+79965057050">+7 (996) 505-70-50</a>.</p>
<h2>Как попасть на консультацию</h2>
<p>Офис «Правового Пилигрима» находится по адресу <strong>Астрахань, ул. Савушкина, д. 43, первый этаж, офис 103</strong>. Принимаем с понедельника по пятницу с 10:00 до 18:00 по местному времени. Перед визитом согласуйте время встречи с юристом.</p>
<p><a href="/#contact">Посмотреть офис на карте и выбрать маршрут</a></p>
<h2>Что подготовить к встрече</h2>
<p>Запишите примерную сумму долга по каждому кредиту или займу. Если у вас есть графики платежей, письма от кредиторов или документы от приставов, возьмите их с собой. На встрече обсудим доходы, имущество и то, какие платежи стало трудно вносить.</p>
<h2>Как проходит сопровождение</h2>
<p>Юрист разберёт вашу ситуацию, объяснит возможные риски и составит список документов. Обсудим стоимость и условия рассрочки. После первой встречи можно продолжить работу дистанционно.</p>
<p><a href="/bankrotstvo-fizicheskih-lic">Этапы и стоимость процедуры</a> · <a href="/blog/bankrotstvo-fizicheskih-lic-astrakhan">Статья о банкротстве в Астрахани</a> · <a href="/cases">Дела из практики</a></p>
"""
tagline = 'Юридические услуги по всей России. Пройти процедуру банкротства можно дистанционно.'
body = 'Всю процедуру банкротства можно пройти дистанционно, без поездок в офис.'
label = 'Банкротство в Астрахани'


def apply():
    home = HomePage.objects.select_for_update().get(pk=1)
    payload = deepcopy(home.published_payload)
    hero = next(s for s in payload['sections'] if s['kind'] == 'hero')
    draft = HomeSection.objects.get(kind='hero')
    if draft.body != hero['body'] or InterfaceText.objects.get(key='brand.tagline').value != payload['texts']['brand.tagline']:
        raise ValueError('Unpublished edits in hero or footer')
    if Page.objects.filter(slug=slug).exists() or Service.objects.filter(slug=slug).exists():
        raise ValueError('Regional route already in use')
    for path, (title, description) in metadata.items():
        key = path.split('/')[-1]
        if path in ('/', '/blog'):
            obj = SEOPage(path=path)
        elif path.startswith('/blog/'):
            obj = BlogPost.objects.get(slug=key)
        elif path.startswith('/cases/'):
            obj = Case.objects.get(slug=key)
        else:
            obj = Service.objects.get(slug=key)
            obj.h1 = obj.h1.replace('в Астрахани', 'по всей России')
            if key == 'yuridicheskie-uslugi':
                obj.h1 = 'Помощь юриста дистанционно'
        if title:
            obj.seo_title = obj.og_title = title
        obj.seo_description = obj.og_description = description
        if obj.pk:
            fields = ["seo_description", "og_description", "updated_at"]
            if title:
                fields.extend(["seo_title", "og_title"])
            if isinstance(obj, Service):
                fields.append("h1")
            obj.updated_at = timezone.now()
            type(obj).objects.filter(pk=obj.pk).update(**{k: getattr(obj,k) for k in fields},)
        else:
            obj.save()
    config = SEOConfiguration.objects.get(pk=1)
    config.area_served = 'Россия'
    config.default_description = metadata['/'][1]
    config.save()
    settings = SiteSettings.objects.get(pk=1)
    settings.subtitle = 'Работаем по всей России'
    settings.save(update_fields=['subtitle'])
    Page.objects.create(slug=slug, title=regional, h1=regional, content=content,
        seo_title=regional + ' — Правовой Пилигрим',
        seo_description='Очная консультация по банкротству в Астрахани на ул. Савушкина, 43, офис 103. Как записаться, что взять с собой и как продолжить работу дистанционно.',
        status='published', published_at=timezone.now(), schema_type='WebPage')
    link = dict(group='services', label=label, href='/'+slug)
    NavigationLink.objects.create(**link, sort_order=100)
    payload['navigation'].append(link)
    payload['texts']['brand.tagline'] = tagline
    InterfaceText.objects.filter(key='brand.tagline').update(value=tagline)
    hero['body'] = draft.body = body
    draft.save(update_fields=['body'])
    print('Homepage version', publish('federal-20261224', restore=payload))


with transaction.atomic():
    apply()
