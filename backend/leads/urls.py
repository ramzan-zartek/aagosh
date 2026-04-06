from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import LeadCreateViewSet, VendorLeadViewSet, AdminLeadViewSet

router = DefaultRouter()
router.register('leads', LeadCreateViewSet, basename='leads')
router.register('vendor/leads', VendorLeadViewSet, basename='vendor-leads')
router.register('admin/leads', AdminLeadViewSet, basename='admin-leads')

urlpatterns = [
    path('', include(router.urls)),
]
