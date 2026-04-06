from django.db import models
from rest_framework import viewsets, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from config.permissions import IsAdmin, IsVendor
from .models import Lead
from .serializers import (
    LeadCreateSerializer,
    LeadListSerializer,
    LeadDetailSerializer,
    LeadAdminUpdateSerializer,
)
from .services import notify_vendor_of_lead, notify_admin_of_concierge


class LeadCreateViewSet(viewsets.ViewSet):
    """Authenticated users create leads (contact reveal or concierge)."""
    permission_classes = [IsAuthenticated]

    def create(self, request):
        serializer = LeadCreateSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        lead = serializer.save()

        if lead.method in (Lead.Method.CALL, Lead.Method.WHATSAPP):
            notify_vendor_of_lead(lead)
        elif lead.method == Lead.Method.CONCIERGE:
            notify_admin_of_concierge(lead)

        return Response(LeadDetailSerializer(lead).data, status=status.HTTP_201_CREATED)


class VendorLeadViewSet(viewsets.ReadOnlyModelViewSet):
    """Vendors view leads for their own listings."""
    permission_classes = [IsVendor]
    search_fields = ['user__name', 'user__phone']
    ordering_fields = ['created_at']

    def get_queryset(self):
        user = self.request.user
        return (
            Lead.objects
            .filter(
                models.Q(venue__user=user) | models.Q(vendor__user=user)
            )
            .select_related('user', 'venue', 'vendor')
        )

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return LeadDetailSerializer
        return LeadListSerializer


class AdminLeadViewSet(viewsets.ModelViewSet):
    """Admin views and manages all leads."""
    queryset = Lead.objects.select_related('user', 'venue', 'vendor')
    permission_classes = [IsAdmin]
    filterset_fields = ['method', 'status']
    search_fields = ['user__name', 'user__phone']
    ordering_fields = ['created_at']

    def get_serializer_class(self):
        if self.action in ('update', 'partial_update'):
            return LeadAdminUpdateSerializer
        if self.action == 'retrieve':
            return LeadDetailSerializer
        return LeadListSerializer
