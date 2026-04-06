from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

from config.permissions import IsAdmin
from .models import CustomUser
from .serializers import (
    OTPRequestSerializer,
    OTPVerifySerializer,
    VendorRegisterSerializer,
    VendorLoginSerializer,
    UserSerializer,
    UserListSerializer,
)
from .services import request_otp, verify_otp, register_vendor, login_vendor, login_admin


class AuthViewSet(viewsets.ViewSet):
    permission_classes = [AllowAny]

    @action(detail=False, methods=['post'], url_path='otp/request')
    def otp_request(self, request):
        serializer = OTPRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        request_otp(serializer.validated_data['phone'])
        return Response({'message': 'OTP sent'}, status=status.HTTP_200_OK)

    @action(detail=False, methods=['post'], url_path='otp/verify')
    def otp_verify(self, request):
        serializer = OTPVerifySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        result = verify_otp(
            serializer.validated_data['phone'],
            serializer.validated_data['otp'],
            serializer.validated_data.get('name', ''),
        )
        if result is None:
            return Response({'error': 'Invalid OTP'}, status=status.HTTP_400_BAD_REQUEST)
        return Response({
            'user': UserSerializer(result['user']).data,
            'tokens': result['tokens'],
        }, status=status.HTTP_200_OK)

    @action(detail=False, methods=['post'], url_path='vendor/register')
    def vendor_register(self, request):
        serializer = VendorRegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = register_vendor(**serializer.validated_data)
        return Response({
            'message': 'Registration successful. Pending admin approval.',
            'user': UserSerializer(user).data,
        }, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['post'], url_path='vendor/login')
    def vendor_login(self, request):
        serializer = VendorLoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        result = login_vendor(
            serializer.validated_data['email'],
            serializer.validated_data['password'],
        )
        if result is None:
            return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)
        if 'error' in result:
            return Response({'error': result['error']}, status=status.HTTP_403_FORBIDDEN)
        return Response({
            'user': UserSerializer(result['user']).data,
            'tokens': result['tokens'],
        }, status=status.HTTP_200_OK)

    @action(detail=False, methods=['post'], url_path='admin/login')
    def admin_login(self, request):
        serializer = VendorLoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        result = login_admin(
            serializer.validated_data['email'],
            serializer.validated_data['password'],
        )
        if result is None:
            return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)
        return Response({
            'user': UserSerializer(result['user']).data,
            'tokens': result['tokens'],
        }, status=status.HTTP_200_OK)

    @action(detail=False, methods=['post'], url_path='logout')
    def logout(self, request):
        try:
            refresh_token = request.data.get('refresh')
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response({'message': 'Logged out'}, status=status.HTTP_200_OK)
        except Exception:
            return Response({'error': 'Invalid token'}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['get'], url_path='me', permission_classes=[IsAuthenticated])
    def me(self, request):
        return Response(UserSerializer(request.user).data)


class UserViewSet(viewsets.ReadOnlyModelViewSet):
    """Admin-only: list and retrieve users."""
    queryset = CustomUser.objects.filter(role=CustomUser.Role.USER)
    serializer_class = UserListSerializer
    permission_classes = [IsAdmin]
    search_fields = ['name', 'phone', 'email']
    ordering_fields = ['created_at', 'last_login']


class AdminVendorAccountViewSet(viewsets.ReadOnlyModelViewSet):
    """Admin: manage vendor accounts (approve/reject)."""
    queryset = CustomUser.objects.filter(role=CustomUser.Role.VENDOR)
    serializer_class = UserListSerializer
    permission_classes = [IsAdmin]
    search_fields = ['name', 'email', 'phone']
    filterset_fields = ['is_approved', 'is_active']

    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        user = self.get_object()
        user.is_approved = True
        user.save(update_fields=['is_approved', 'updated_at'])
        return Response(UserSerializer(user).data)

    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        user = self.get_object()
        user.is_approved = False
        user.is_active = False
        user.save(update_fields=['is_approved', 'is_active', 'updated_at'])
        return Response(UserSerializer(user).data)


class AdminDashboardViewSet(viewsets.ViewSet):
    """Admin: dashboard stats."""
    permission_classes = [IsAdmin]

    @action(detail=False, methods=['get'])
    def stats(self, request):
        from datetime import timedelta
        from django.utils import timezone
        from venues.models import Venue
        from vendors.models import Vendor
        from leads.models import Lead

        today = timezone.now().date()
        week_ago = today - timedelta(days=7)
        month_ago = today - timedelta(days=30)

        return Response({
            'users': {
                'total': CustomUser.objects.filter(role=CustomUser.Role.USER).count(),
            },
            'vendors': {
                'total': CustomUser.objects.filter(role=CustomUser.Role.VENDOR).count(),
                'pending': CustomUser.objects.filter(role=CustomUser.Role.VENDOR, is_approved=False).count(),
            },
            'venues': {
                'total': Venue.objects.count(),
                'published': Venue.objects.filter(status=Venue.Status.PUBLISHED).count(),
                'pending': Venue.objects.filter(status=Venue.Status.PENDING).count(),
            },
            'vendor_listings': {
                'total': Vendor.objects.count(),
                'published': Vendor.objects.filter(status=Vendor.Status.PUBLISHED).count(),
                'pending': Vendor.objects.filter(status=Vendor.Status.PENDING).count(),
            },
            'leads': {
                'total': Lead.objects.count(),
                'today': Lead.objects.filter(created_at__date=today).count(),
                'this_week': Lead.objects.filter(created_at__date__gte=week_ago).count(),
                'this_month': Lead.objects.filter(created_at__date__gte=month_ago).count(),
                'concierge_pending': Lead.objects.filter(
                    method=Lead.Method.CONCIERGE, status=Lead.Status.NEW
                ).count(),
            },
        })
