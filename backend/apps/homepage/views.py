from django.conf import settings
from django.core import signing
from django.contrib.auth import get_user_model
from django.views.decorators.cache import never_cache
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from .models import HomePage
from .services import build_draft, resolve_records
from .quiz import evaluate


@never_cache
@api_view(['GET'])
@permission_classes([AllowAny])
def homepage(request):
    page = HomePage.objects.first()
    if not page or not page.published_payload:
        return Response({'detail': 'Главная ещё не опубликована.'}, status=503)
    return Response(resolve_records(page.published_payload))


def preview_payload(request):
    try:
        user_id = signing.loads(request.query_params.get('token', ''), salt='homepage-preview', max_age=900)
        user = get_user_model().objects.get(pk=user_id, is_active=True, is_staff=True)
        if not user.has_perm('homepage.view_homepage'):
            raise ValueError('Permission denied')
    except (signing.BadSignature, ValueError, get_user_model().DoesNotExist):
        from rest_framework.exceptions import PermissionDenied
        raise PermissionDenied('Ссылка предпросмотра недействительна или истекла.')
    payload = build_draft()
    payload['version'] = 'draft'
    return payload


@never_cache
@api_view(['GET'])
@permission_classes([AllowAny])
def preview(request):
    response = Response(resolve_records(preview_payload(request)))
    response['X-Robots-Tag'] = 'noindex, nofollow'
    return response


@never_cache
@api_view(['POST'])
@permission_classes([AllowAny])
def quiz_result(request):
    if not isinstance(request.data, dict):
        from rest_framework.exceptions import ValidationError
        raise ValidationError('Ожидается объект ответов.')
    if request.query_params.get('token'):
        payload = preview_payload(request)
    else:
        page = HomePage.objects.first()
        if not page or not page.published_payload:
            return Response({'detail': 'Квиз обновляется.'}, status=503)
        payload = page.published_payload
    return Response(evaluate(request.data.get('answers'), payload))
