from rest_framework import viewsets
from config.permissions import IsAdminOrReadOnly
from .models import Category, SubCategory
from .serializers import (
    CategorySerializer,
    CategoryListSerializer,
    SubCategorySerializer,
    SubCategoryCreateSerializer,
)


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.prefetch_related('subcategories')
    permission_classes = [IsAdminOrReadOnly]
    filterset_fields = ['type']
    search_fields = ['name']
    lookup_field = 'slug'

    def get_serializer_class(self):
        if self.action == 'list':
            return CategoryListSerializer
        return CategorySerializer

    def get_queryset(self):
        qs = super().get_queryset()
        if self.action == 'list' and not (
            self.request.user.is_authenticated and self.request.user.role == 'admin'
        ):
            qs = qs.filter(is_active=True)
        return qs


class SubCategoryViewSet(viewsets.ModelViewSet):
    queryset = SubCategory.objects.select_related('category')
    permission_classes = [IsAdminOrReadOnly]
    filterset_fields = ['category', 'is_active']
    search_fields = ['name']

    def get_serializer_class(self):
        if self.action in ('create', 'update', 'partial_update'):
            return SubCategoryCreateSerializer
        return SubCategorySerializer
