from rest_framework import serializers
from .models import CatalogItem, Service

class ServiceListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for list views — excludes heavy `content`."""
    class Meta:
        model = Service
        fields = [
            'id', 'title', 'slug', 'h1', 'short_description',
            'icon', 'cover_image', 'is_featured',
            'seo_title', 'seo_description',
        ]

class CatalogItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = CatalogItem
        fields = ('id', 'kind', 'title', 'description', 'image', 'default_image')


class ServiceSerializer(serializers.ModelSerializer):
    catalog_items = CatalogItemSerializer(many=True, read_only=True)

    class Meta:
        model = Service
        fields = '__all__'
