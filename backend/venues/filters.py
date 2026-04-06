import django_filters
from .models import Venue


class VenueFilter(django_filters.FilterSet):
    budget_min = django_filters.NumberFilter(field_name='budget_min', lookup_expr='gte')
    budget_max = django_filters.NumberFilter(field_name='budget_max', lookup_expr='lte')
    capacity_min = django_filters.NumberFilter(field_name='capacity', lookup_expr='gte')
    capacity_max = django_filters.NumberFilter(field_name='capacity', lookup_expr='lte')
    rooms_min = django_filters.NumberFilter(field_name='rooms_available', lookup_expr='gte')
    rating_min = django_filters.NumberFilter(field_name='rating', lookup_expr='gte')
    city = django_filters.CharFilter(field_name='city__slug')
    category = django_filters.CharFilter(field_name='category__slug')
    subcategory = django_filters.CharFilter(field_name='subcategory__slug')

    class Meta:
        model = Venue
        fields = []
