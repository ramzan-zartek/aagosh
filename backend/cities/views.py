from rest_framework import viewsets
from config.permissions import IsAdminOrReadOnly
from .models import City
from .serializers import CitySerializer, CityListSerializer


class CityViewSet(viewsets.ModelViewSet):
    queryset = City.objects.all()
    permission_classes = [IsAdminOrReadOnly]
    search_fields = ['name']
    lookup_field = 'slug'

    def get_serializer_class(self):
        if self.action == 'list':
            return CityListSerializer
        return CitySerializer

    def get_queryset(self):
        qs = super().get_queryset()
        if self.action == 'list' and not (
            self.request.user.is_authenticated and self.request.user.role == 'admin'
        ):
            qs = qs.filter(is_active=True)
        return qs
