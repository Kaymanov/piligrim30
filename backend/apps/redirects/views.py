from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from django.core.exceptions import ValidationError
from .models import Redirect, internal_path
from .serializers import RedirectSerializer

class RedirectViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Redirect.objects.filter(is_active=True)
    serializer_class = RedirectSerializer

    @action(detail=False, methods=['get'])
    def resolve(self, request):
        path = request.query_params.get('path', '')
        if not internal_path(path) or len(path) > 255:
            return Response({'detail': 'Invalid path'}, status=400)
        record = self.get_queryset().filter(old_path=path).first()
        if not record:
            return Response({'detail': 'No redirect'}, status=404)
        try:
            record.clean()
        except ValidationError:
            return Response({'detail': 'No usable redirect'}, status=404)
        return Response({'new_path': record.new_path, 'status_code': record.status_code})
