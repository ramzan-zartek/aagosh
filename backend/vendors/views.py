from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from config.permissions import IsAdmin, IsVendor
from .models import Vendor, VendorImage
from .serializers import (
    VendorListSerializer,
    VendorDetailSerializer,
    VendorCreateSerializer,
    VendorAdminSerializer,
    VendorImageSerializer,
)
from .filters import VendorFilter
from .services import approve_vendor_listing, reject_vendor_listing, increment_view_count


class PublicVendorViewSet(viewsets.ReadOnlyModelViewSet):
    """Public listing and detail views for vendors."""
    permission_classes = [AllowAny]
    filterset_class = VendorFilter
    search_fields = ['title', 'description']
    ordering_fields = ['rating', 'created_at', 'budget_min']
    lookup_field = 'slug'

    def get_queryset(self):
        return (
            Vendor.objects
            .filter(status=Vendor.Status.PUBLISHED)
            .select_related('city', 'category', 'subcategory')
            .prefetch_related('images')
        )

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return VendorDetailSerializer
        return VendorListSerializer

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        increment_view_count(instance.id)
        serializer = self.get_serializer(instance)
        return Response(serializer.data)

    @action(detail=False, methods=['get'], url_path='featured')
    def featured(self, request):
        qs = self.get_queryset().filter(is_featured=True)[:10]
        serializer = VendorListSerializer(qs, many=True)
        return Response(serializer.data)


class VendorOwnListingViewSet(viewsets.ModelViewSet):
    """Vendor manages their own listings."""
    permission_classes = [IsVendor]
    serializer_class = VendorCreateSerializer

    def get_queryset(self):
        return (
            Vendor.objects
            .filter(user=self.request.user)
            .select_related('city', 'category', 'subcategory')
            .prefetch_related('images')
        )

    def get_serializer_class(self):
        if self.action == 'list':
            return VendorListSerializer
        if self.action == 'retrieve':
            return VendorDetailSerializer
        return VendorCreateSerializer

    def perform_update(self, serializer):
        serializer.save(status=Vendor.Status.PENDING)

    @action(detail=True, methods=['post'], url_path='images')
    def upload_image(self, request, pk=None):
        vendor = self.get_object()
        image = request.FILES.get('image')
        if not image:
            return Response({'error': 'No image provided'}, status=status.HTTP_400_BAD_REQUEST)
        is_primary = request.data.get('is_primary', False)
        order = request.data.get('order', 0)
        vendor_image = VendorImage.objects.create(
            vendor=vendor, image=image, is_primary=is_primary, order=order
        )
        return Response(VendorImageSerializer(vendor_image).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['delete'], url_path='images/(?P<image_id>[^/.]+)')
    def delete_image(self, request, pk=None, image_id=None):
        vendor = self.get_object()
        try:
            image = vendor.images.get(pk=image_id)
            image.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except VendorImage.DoesNotExist:
            return Response({'error': 'Image not found'}, status=status.HTTP_404_NOT_FOUND)


class AdminVendorViewSet(viewsets.ModelViewSet):
    """Admin manages all vendor listings."""
    queryset = Vendor.objects.select_related('city', 'category', 'subcategory', 'user').prefetch_related('images')
    serializer_class = VendorAdminSerializer
    permission_classes = [IsAdmin]
    filterset_class = VendorFilter
    search_fields = ['title', 'description']

    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        vendor = approve_vendor_listing(pk)
        return Response(VendorAdminSerializer(vendor).data)

    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        reason = request.data.get('reason', '')
        if not reason:
            return Response({'error': 'Rejection reason is required'}, status=status.HTTP_400_BAD_REQUEST)
        vendor = reject_vendor_listing(pk, reason)
        return Response(VendorAdminSerializer(vendor).data)
