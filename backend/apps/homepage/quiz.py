"""A preliminary discussion guide, not an automatic legal eligibility verdict."""
from rest_framework.exceptions import ValidationError
from .pricing import service_price

REQUIRED_KEYS = {'debt_amount', 'has_overdue', 'has_enforcement', 'has_property', 'has_mortgage', 'income_type'}


def evaluate(answers, payload):
    if not isinstance(answers, dict) or set(answers) != REQUIRED_KEYS:
        raise ValidationError({'quiz_answers': 'Ответьте на все шесть вопросов.'})
    questions = {q['key']: q for q in payload.get('questions', [])}
    summary = []
    normalized = {}
    for key in REQUIRED_KEYS:
        q = questions.get(key)
        if not q:
            raise ValidationError('Конфигурация квиза обновляется. Попробуйте позже.')
        options = {o['code']: o for o in q['options']}
        raw = answers[key]
        values = raw if isinstance(raw, list) else [raw]
        if not values or any(not isinstance(v, str) or v not in options for v in values):
            raise ValidationError({'quiz_answers': 'Проверьте варианты ответов.'})
        if len(values) != len(set(values)) or not q['multiple'] and len(values) != 1:
            raise ValidationError({'quiz_answers': 'Неверное количество ответов.'})
        if len(values) > 1 and any(options[v].get('exclusive') for v in values):
            raise ValidationError({'quiz_answers': 'Вариант «нет имущества» выбирается отдельно.'})
        normalized[key] = values if q['multiple'] else values[0]
        summary.append({'key': key, 'question': q['title'], 'answer': ', '.join(options[v]['label'] for v in values)})
    # Keep the questionnaire's editor-defined order in the visible summary.
    summary.sort(key=lambda x: list(questions).index(x['key']))
    property_values = normalized['has_property']
    if normalized['has_mortgage'] == 'yes' or any(x in property_values for x in ('multiple', 'vehicle')):
        code = 'property'
    elif normalized['has_enforcement'] == 'unknown' or normalized['has_overdue'] == 'no':
        code = 'review'
    else:
        code = 'discussion'
    texts = payload.get('texts', {})
    return {'code': code, 'title': texts.get(f'quiz.{code}.title', 'Обсудите ситуацию с юристом'),
            'text': texts.get(f'quiz.{code}.text', 'Для точного вывода нужно изучить документы.'),
            'note': texts.get('quiz.result_note', 'Предварительный ориентир; не является юридическим заключением.'),
            'summary': summary, 'answers': normalized, 'version': payload.get('version', 0),
            'pricing': service_price(normalized['debt_amount'])}
