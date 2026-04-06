from rest_framework import viewsets
from rest_framework.permissions import AllowAny
from config.permissions import IsAdmin
from .models import Banner
from .serializers import BannerSerializer, BannerListSerializer


class PublicBannerViewSet(viewsets.ReadOnlyModelViewSet):
    """Public: list active banners."""
    queryset = Banner.objects.filter(is_active=True)
    serializer_class = BannerListSerializer
    permission_classes = [AllowAny]
    pagination_class = None


class AdminBannerViewSet(viewsets.ModelViewSet):
    """Admin: full CRUD for banners."""
    queryset = Banner.objects.all()
    serializer_class = BannerSerializer
    permission_classes = [IsAdmin]
