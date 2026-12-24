"""Composition is versioned; editorial records remain in their existing apps."""
from copy import deepcopy
from django.db import transaction
from django.utils import timezone
from django.core.exceptions import ValidationError
from apps.site_settings.models import SiteSettings
from apps.site_settings.serializers import SiteSettingsSerializer
from .models import (HomePage, HomeSection, TeamMember, InterfaceText, NavigationLink,
                     QuizQuestion, HomeRevision)


def image_data(obj):
    return {'image': obj.image.url if obj.image else obj.image_path,
            'image_alt': obj.image_alt, 'image_position': obj.image_position}


def team_member_data(member):
    fields = ('id', 'name', 'role', 'description', 'experience_text', 'education',
              'specialization_one', 'specialization_two', 'button_label', 'is_demo')
    return {**{field: getattr(member, field) for field in fields}, **image_data(member)}


def build_draft():
    sections = []
    for section in HomeSection.objects.filter(enabled=True).prefetch_related('items', 'selections'):
        s = {k: getattr(section, k) for k in ('key', 'kind', 'title', 'subtitle', 'body',
                                             'footnote', 'side_title', 'side_text')}
        s.update(image_data(section))
        s['image_mobile'] = section.image_mobile.url if section.image_mobile else ''
        s['cta'] = {'label': section.cta_label, 'action': section.cta_action, 'href': section.cta_href}
        s['secondary'] = {'label': section.secondary_label, 'action': section.secondary_action,
                          'href': section.secondary_href}
        s['items'] = [{**{k: getattr(i, k) for k in ('title', 'text', 'details', 'duration_label', 'icon')},
                       **image_data(i)} for i in section.items.all()]
        s['selection'] = [{k: getattr(v, k + '_id') for k in ('post', 'case', 'review', 'faq')}
                          for v in section.selections.all()]
        sections.append(s)
    team = [team_member_data(member) for member in TeamMember.objects.filter(published=True)]
    questions = [{'key': q.key, 'title': q.title, 'hint': q.hint, 'multiple': q.multiple,
                  'options': [{k: getattr(o, k) for k in ('code', 'label', 'exclusive')} for o in q.options.all()]}
                 for q in QuizQuestion.objects.prefetch_related('options')]
    return {'sections': sections, 'team': team, 'questions': questions,
            'texts': dict(InterfaceText.objects.values_list('key', 'value')),
            'navigation': list(NavigationLink.objects.values('group', 'label', 'href'))}


def validate_composition(payload):
    from .quiz import REQUIRED_KEYS
    keys = {q['key'] for q in payload['questions']}
    if keys != REQUIRED_KEYS:
        raise ValidationError('Сохраните все шесть тем квиза; коды вопросов не должны меняться.')
    from .defaults import QUESTIONS
    from .pricing import LEGACY_DEBT_CODES
    expected = {key: {code for code, _ in options} for key, _, _, options in QUESTIONS}
    for q in payload['questions']:
        codes = {o['code'] for o in q['options']}
        valid_codes = codes == expected[q['key']] or q['key'] == 'debt_amount' and codes == LEGACY_DEBT_CODES
        if not valid_codes or q['multiple'] != (q['key'] == 'has_property'):
            raise ValidationError('Стабильные коды и режим выбора вопросов менять нельзя; редактируйте подписи.')
        if any(o['exclusive'] != (q['multiple'] and o['code'] == 'none') for o in q['options']):
            raise ValidationError('У вопроса об имуществе вариант «Нет» должен исключать остальные варианты.')
        if not q['options']:
            raise ValidationError(f'Нет вариантов ответа: {q["title"]}')
    for s in payload['sections']:
        if not s['title'].strip():
            raise ValidationError('У каждой секции должен быть заголовок.')
        for action in (s['cta'], s['secondary']):
            if action['action'] == 'link' and not action['href']:
                raise ValidationError(f'Укажите адрес ссылки секции «{s["title"]}».')


@transaction.atomic
def publish(author='', restore=None):
    page = HomePage.objects.select_for_update().get(pk=1)
    payload = deepcopy(restore) if restore is not None else build_draft()
    validate_composition(payload)
    page.version += 1
    payload['version'] = page.version
    page.published_payload = payload
    page.published_at = timezone.now()
    page.save(update_fields=['version', 'published_payload', 'published_at'])
    HomeRevision.objects.create(version=page.version, payload=payload, author=author)
    return page.version


@transaction.atomic
def publish_team_member(member, author):
    page = HomePage.objects.select_for_update().filter(pk=1).first()
    if not page or not page.published_payload:
        raise ValidationError('Сначала опубликуйте главную страницу.')

    payload = deepcopy(page.published_payload)
    team = [entry for entry in payload['team'] if entry['id'] != member.pk]
    if member.published:
        # Move only this card. Other published cards keep their relative order.
        predecessors = TeamMember.objects.filter(pk__in=[entry['id'] for entry in team])
        position = predecessors.filter(sort_order__lt=member.sort_order).count()
        position += predecessors.filter(sort_order=member.sort_order, pk__lt=member.pk).count()
        team.insert(position, team_member_data(member))
    if team != payload['team']:
        payload['team'] = team
        return publish(author, restore=payload)
    return page.version


@transaction.atomic
def publish_mortgage_section(section, author):
    page = HomePage.objects.select_for_update().get(pk=section.page_id)
    payload = deepcopy(page.published_payload)
    if not payload.get('sections'):
        raise ValidationError('Сначала опубликуйте главную страницу.')

    sections = [entry for entry in payload['sections'] if entry['key'] != section.key]
    if section.enabled:
        position = next((i for i, entry in enumerate(sections) if entry['kind'] == 'problems'), None)
        if position is None:
            raise ValidationError('Сначала опубликуйте секцию «Когда обратиться».')
        entry = next(entry for entry in build_draft()['sections'] if entry['key'] == section.key)
        sections.insert(position, entry)
    if sections == payload['sections']:
        return page.version
    payload['sections'] = sections
    return publish(author, restore=payload)


def resolve_records(payload):
    from apps.blog.models import BlogPost
    from apps.blog.serializers import BlogPostListSerializer
    from apps.cases.models import Case
    from apps.cases.serializers import CaseSerializer
    from apps.reviews.models import Review
    from apps.reviews.serializers import ReviewSerializer
    from apps.faq.models import FAQ
    from apps.faq.serializers import FAQSerializer
    result = deepcopy(payload)
    sources = {
        'posts': ('post', BlogPost.objects.filter(status='published').select_related('category').order_by('-published_at'), BlogPostListSerializer, 4),
        'cases': ('case', Case.objects.filter(status='published').order_by('-published_at'), CaseSerializer, 4),
        'reviews': ('review', Review.objects.filter(is_published=True), ReviewSerializer, None),
        'faq': ('faq', FAQ.objects.filter(is_published=True), FAQSerializer, None),
    }
    for section in result.get('sections', []):
        if section['kind'] not in sources:
            continue
        field, queryset, serializer, limit = sources[section['kind']]
        selected = [x[field] for x in section.get('selection', []) if x.get(field)]
        if selected:
            by_id = {x.pk: x for x in queryset.filter(pk__in=selected)}
            rows = [by_id[pk] for pk in selected if pk in by_id]
        else:
            rows = list(queryset[:limit]) if limit else list(queryset)
        section['records'] = serializer(rows, many=True).data
    settings = SiteSettings.objects.first()
    result['settings'] = SiteSettingsSerializer(settings).data if settings else {}
    return result
