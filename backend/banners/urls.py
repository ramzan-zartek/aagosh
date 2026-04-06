from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PublicBannerViewSet, AdminBannerViewSet

router = DefaultRouter()
router.register('banners', PublicBannerViewSet, basename='public-banners')
router.register('admin/banners', AdminBannerViewSet, basename='admin-banners')

urlpatterns = [
    path('', include(router.urls)),
]
