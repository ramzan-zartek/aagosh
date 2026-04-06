from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from config.permissions import IsAdmin, IsVendor
from .models import Venue, VenueImage
from .serializers import (
    VenueListSerializer,
    VenueDetailSerializer,
    VenueCreateSerializer,
    VenueAdminSerializer,
    VenueImageSerializer,
)
from .filters import VenueFilter
from .services import approve_venue, reject_venue, increment_view_count


class PublicVenueViewSet(viewsets.ReadOnlyModelViewSet):
    """Public listing and detail views for venues."""
    permission_classes = [AllowAny]
    filterset_class = VenueFilter
    search_fields = ['title', 'description', 'address']
    ordering_fields = ['rating', 'created_at', 'budget_min']
    lookup_field = 'slug'

    def get_queryset(self):
        return (
            Venue.objects
            .filter(status=Venue.Status.PUBLISHED)
            .select_related('city', 'category', 'subcategory')
            .prefetch_related('images')
        )

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return VenueDetailSerializer
        return VenueListSerializer

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        increment_view_count(instance.id)
        serializer = self.get_serializer(instance)
        return Response(serializer.data)

    @action(detail=False, methods=['get'], url_path='featured')
    def featured(self, request):
        qs = self.get_queryset().filter(is_featured=True)[:10]
        serializer = VenueListSerializer(qs, many=True)
        return Response(serializer.data)


class VendorVenueViewSet(viewsets.ModelViewSet):
    """Vendor manages their own venues."""
    permission_classes = [IsVendor]
    serializer_class = VenueCreateSerializer

    def get_queryset(self):
        return (
            Venue.objects
            .filter(user=self.request.user)
            .select_related('city', 'category', 'subcategory')
            .prefetch_related('images')
        )

    def get_serializer_class(self):
        if self.action in ('list',):
            return VenueListSerializer
        if self.action in ('retrieve',):
            return VenueDetailSerializer
        return VenueCreateSerializer

    def perform_update(self, serializer):
        serializer.save(status=Venue.Status.PENDING)

    @action(detail=True, methods=['post'], url_path='images')
    def upload_image(self, request, pk=None):
        venue = self.get_object()
        image = request.FILES.get('image')
        if not image:
            return Response({'error': 'No image provided'}, status=status.HTTP_400_BAD_REQUEST)
        is_primary = request.data.get('is_primary', False)
        order = request.data.get('order', 0)
        venue_image = VenueImage.objects.create(
            venue=venue, image=image, is_primary=is_primary, order=order
        )
        return Response(VenueImageSerializer(venue_image).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['delete'], url_path='images/(?P<image_id>[^/.]+)')
    def delete_image(self, request, pk=None, image_id=None):
        venue = self.get_object()
        try:
            image = venue.images.get(pk=image_id)
            image.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except VenueImage.DoesNotExist:
            return Response({'error': 'Image not found'}, status=status.HTTP_404_NOT_FOUND)


class AdminVenueViewSet(viewsets.ModelViewSet):
    """Admin manages all venues."""
    queryset = Venue.objects.select_related('city', 'category', 'subcategory', 'user').prefetch_related('images')
    serializer_class = VenueAdminSerializer
    permission_classes = [IsAdmin]
    filterset_class = VenueFilter
    search_fields = ['title', 'description']

    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        venue = approve_venue(pk)
        return Response(VenueAdminSerializer(venue).data)

    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        reason = request.data.get('reason', '')
        if not reason:
            return Response({'error': 'Rejection reason is required'}, status=status.HTTP_400_BAD_REQUEST)
        venue = reject_venue(pk, reason)
        return Response(VenueAdminSerializer(venue).data)
