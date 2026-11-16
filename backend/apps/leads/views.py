from django.middleware.csrf import get_token
from rest_framework import viewsets, mixins, status
from rest_framework.decorators import api_view, action
from rest_framework.response import Response
import logging

from .models import Lead
from .serializers import LeadSerializer
from .tasks import send_lead_notification_task

logger = logging.getLogger(__name__)


class LeadViewSet(mixins.CreateModelMixin, viewsets.GenericViewSet):
    """
    ViewSet для создания заявок (leads).
    Поддерживает три типа: стандартная, квиз, обратный звонок.
    """
    queryset = Lead.objects.all()
    serializer_class = LeadSerializer
    def perform_create(self, serializer):
        """Save lead and dispatch async email notification via Celery.
        Spam-flagged leads are saved but notification is suppressed."""
        lead = serializer.save()

        # Skip notification for leads flagged as spam by bot protection
        if lead.status == Lead.Status.SPAM:
            logger.info(f"Skipping notification for spam Lead ID: {lead.pk}")
            return

        # Dispatch async — user gets 201 immediately; email goes in background.
        # Falls back to synchronous send if Celery/Redis is unavailable.
        try:
            send_lead_notification_task.delay(lead.pk)
        except Exception:
            from .services import send_lead_notification
            logger.warning(
                f"Celery unavailable — sending email synchronously for Lead {lead.pk}"
            )
            send_lead_notification(lead)

    def create(self, request, *args, **kwargs):
        return self.submit(request, None)

    def submit(self, request, lead_type):
        from uuid import UUID
        from .services import normalize_phone
        if not isinstance(request.data, dict):
            from rest_framework.exceptions import ValidationError
            raise ValidationError('Ожидается объект данных формы.')
        data = request.data.copy()
        data['lead_type'] = lead_type or Lead.LeadType.DEFAULT
        try:
            request_id = UUID(str(data.get('request_id', '')))
        except ValueError:
            request_id = None
        existing = Lead.objects.filter(request_id=request_id).first() if request_id else None
        if existing and normalize_phone(existing.phone) == normalize_phone(str(data.get('phone', ''))):
            return Response({'id': existing.pk, 'accepted': True}, status=201)
        serializer = self.get_serializer(data=data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        return Response({'id': serializer.instance.pk, 'accepted': True}, status=201)

    @action(detail=False, methods=['post'], url_path='quiz')
    def quiz_lead(self, request):
        return self.submit(request, Lead.LeadType.QUIZ)

    @action(detail=False, methods=['post'], url_path='callback')
    def callback_lead(self, request):
        return self.submit(request, Lead.LeadType.CALLBACK)


@api_view(['GET'])
def get_csrf_token(request):
    """
    Endpoint для получения CSRF-токена.
    Frontend вызывает GET /api/v1/csrf/ перед отправкой форм.
    Токен устанавливается в cookie и возвращается в теле ответа.
    """
    token = get_token(request)
    response = Response({'csrfToken': token})
    response['Cache-Control'] = 'no-store'
    return response
