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
from .services import request_otp, verify_otp, register_vendor, login_vendor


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
