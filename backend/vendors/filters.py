import django_filters
from .models import Vendor


class VendorFilter(django_filters.FilterSet):
    budget_min = django_filters.NumberFilter(field_name='budget_min', lookup_expr='gte')
    budget_max = django_filters.NumberFilter(field_name='budget_max', lookup_expr='lte')
    rating_min = django_filters.NumberFilter(field_name='rating', lookup_expr='gte')
    is_verified = django_filters.BooleanFilter(field_name='is_verified')
    city = django_filters.CharFilter(field_name='city__slug')
    category = django_filters.CharFilter(field_name='category__slug')
    subcategory = django_filters.CharFilter(field_name='subcategory__slug')

    class Meta:
        model = Vendor
        fields = []
