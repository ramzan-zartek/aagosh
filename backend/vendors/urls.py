from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PublicVendorViewSet, VendorOwnListingViewSet, AdminVendorViewSet

router = DefaultRouter()
router.register('vendors', PublicVendorViewSet, basename='public-vendors')
router.register('vendor/listings', VendorOwnListingViewSet, basename='vendor-listings')
router.register('admin/vendors', AdminVendorViewSet, basename='admin-vendors')

urlpatterns = [
    path('', include(router.urls)),
]
