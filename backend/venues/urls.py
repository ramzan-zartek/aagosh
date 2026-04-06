from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PublicVenueViewSet, VendorVenueViewSet, AdminVenueViewSet

router = DefaultRouter()
router.register('venues', PublicVenueViewSet, basename='public-venues')
router.register('vendor/venues', VendorVenueViewSet, basename='vendor-venues')
router.register('admin/venues', AdminVenueViewSet, basename='admin-venues')

urlpatterns = [
    path('', include(router.urls)),
]
