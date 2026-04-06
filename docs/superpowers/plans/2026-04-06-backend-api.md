# Backend API Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Django REST backend for Aagosh — models, auth, API endpoints, lead tracking, and email notifications.

**Architecture:** Django project in `backend/` with `config/` for project settings and per-domain apps: `accounts`, `venues`, `vendors`, `categories`, `leads`. Services layer for business logic, thin ViewSets, JWT auth for users (OTP-based), email+password for vendors/admins.

**Tech Stack:** Python 3.14+, Django 5.2+, DRF 3.16+, PostgreSQL, simplejwt, dj-rest-auth, django-allauth, django-filter, drf-spectacular, python-decouple

---

## File Structure

```
backend/
├── manage.py
├── requirements.txt
├── .env.example
├── .env
├── config/
│   ├── __init__.py
│   ├── settings.py
│   ├── urls.py
│   ├── wsgi.py
│   ├── asgi.py
│   ├── permissions.py
│   └── storage_backends.py
├── accounts/
│   ├── __init__.py
│   ├── models.py          # CustomUser, UserType
│   ├── serializers.py     # User registration, login, profile serializers
│   ├── views.py           # Auth ViewSets (OTP, vendor auth)
│   ├── services.py        # OTP verification, vendor approval
│   ├── signals.py         # Post-registration signals
│   ├── admin.py
│   ├── urls.py
│   └── apps.py
├── categories/
│   ├── __init__.py
│   ├── models.py          # Category, SubCategory
│   ├── serializers.py
│   ├── views.py
│   ├── admin.py
│   └── apps.py
├── venues/
│   ├── __init__.py
│   ├── models.py          # Venue, VenueImage
│   ├── serializers.py     # VenueListSerializer, VenueDetailSerializer, VenueCreateSerializer
│   ├── views.py           # VenueViewSet
│   ├── filters.py         # VenueFilter
│   ├── services.py        # Venue approval logic
│   ├── admin.py
│   └── apps.py
├── vendors/
│   ├── __init__.py
│   ├── models.py          # Vendor, VendorImage
│   ├── serializers.py
│   ├── views.py
│   ├── filters.py
│   ├── services.py
│   ├── admin.py
│   └── apps.py
├── leads/
│   ├── __init__.py
│   ├── models.py          # Lead
│   ├── serializers.py
│   ├── views.py
│   ├── services.py        # Lead creation + email notifications
│   ├── admin.py
│   └── apps.py
├── cities/
│   ├── __init__.py
│   ├── models.py          # City
│   ├── serializers.py
│   ├── views.py
│   ├── admin.py
│   └── apps.py
└── banners/
    ├── __init__.py
    ├── models.py          # Banner
    ├── serializers.py
    ├── views.py
    ├── admin.py
    └── apps.py
```

---

## Task 1: Project Scaffold & Settings

**Files:**
- Create: `backend/manage.py`
- Create: `backend/config/__init__.py`
- Create: `backend/config/settings.py`
- Create: `backend/config/urls.py`
- Create: `backend/config/wsgi.py`
- Create: `backend/config/asgi.py`
- Create: `backend/requirements.txt`
- Create: `backend/.env.example`
- Create: `backend/.env`

- [ ] **Step 1: Create requirements.txt**

```
django>=5.2,<6.0
djangorestframework>=3.16,<4.0
djangorestframework-simplejwt>=5.3,<6.0
dj-rest-auth>=7.0,<8.0
django-allauth>=65.0,<66.0
django-filter>=24.0,<25.0
django-cors-headers>=4.4,<5.0
drf-spectacular>=0.28,<1.0
python-decouple>=3.8,<4.0
psycopg2-binary>=2.9,<3.0
django-storages>=1.14,<2.0
boto3>=1.35,<2.0
Pillow>=11.0,<12.0
```

- [ ] **Step 2: Create .env.example**

```
SECRET_KEY=
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

DB_NAME=aagosh
DB_USER=postgres
DB_PASSWORD=
DB_HOST=localhost
DB_PORT=5432

CORS_ALLOWED_ORIGINS=http://localhost:3000
CSRF_TRUSTED_ORIGINS=http://localhost:3000

EMAIL_HOST=
EMAIL_PORT=587
EMAIL_HOST_USER=
EMAIL_HOST_PASSWORD=
DEFAULT_FROM_EMAIL=noreply@ezvenues.com

USE_S3=False
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_STORAGE_BUCKET_NAME=
AWS_S3_REGION_NAME=

FRONTEND_URL=http://localhost:3000
```

- [ ] **Step 3: Create .env with dev defaults**

Copy `.env.example` and fill in local dev values. Set `SECRET_KEY` to a generated value, `DEBUG=True`, database credentials for local PostgreSQL.

- [ ] **Step 4: Create the Django project using django-admin**

Run from `backend/`:
```bash
cd backend
pip install -r requirements.txt
django-admin startproject config .
```

This creates `manage.py` and `config/` with `settings.py`, `urls.py`, `wsgi.py`, `asgi.py`.

- [ ] **Step 5: Configure settings.py**

Replace the generated `config/settings.py` with:

```python
from pathlib import Path
from datetime import timedelta
from decouple import config, Csv

BASE_DIR = Path(__file__).resolve().parent.parent

SECRET_KEY = config('SECRET_KEY')
DEBUG = config('DEBUG', default=False, cast=bool)
ALLOWED_HOSTS = config('ALLOWED_HOSTS', default='', cast=Csv())

INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'django.contrib.sites',
    # Third party
    'rest_framework',
    'rest_framework.authtoken',
    'rest_framework_simplejwt',
    'rest_framework_simplejwt.token_blacklist',
    'django_filters',
    'corsheaders',
    'drf_spectacular',
    'allauth',
    'allauth.account',
    'dj_rest_auth',
    'dj_rest_auth.registration',
    # Local apps
    'accounts',
    'categories',
    'cities',
    'venues',
    'vendors',
    'leads',
    'banners',
]

SITE_ID = 1

MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
    'allauth.account.middleware.AccountMiddleware',
]

ROOT_URLCONF = 'config.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'config.wsgi.application'

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': config('DB_NAME', default='aagosh'),
        'USER': config('DB_USER', default='postgres'),
        'PASSWORD': config('DB_PASSWORD', default=''),
        'HOST': config('DB_HOST', default='localhost'),
        'PORT': config('DB_PORT', default='5432'),
    }
}

AUTH_PASSWORD_VALIDATORS = [
    {'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator'},
    {'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator'},
    {'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator'},
    {'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator'},
]

LANGUAGE_CODE = 'en-us'
TIME_ZONE = 'Asia/Kolkata'
USE_I18N = True
USE_TZ = True

STATIC_URL = 'static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'
MEDIA_URL = 'media/'
MEDIA_ROOT = BASE_DIR / 'media'

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

AUTH_USER_MODEL = 'accounts.CustomUser'

# REST Framework
REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': (
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ),
    'DEFAULT_PERMISSION_CLASSES': (
        'rest_framework.permissions.IsAuthenticated',
    ),
    'DEFAULT_FILTER_BACKENDS': (
        'django_filters.rest_framework.DjangoFilterBackend',
        'rest_framework.filters.SearchFilter',
        'rest_framework.filters.OrderingFilter',
    ),
    'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
    'PAGE_SIZE': 20,
    'DEFAULT_SCHEMA_CLASS': 'drf_spectacular.openapi.AutoSchema',
    'DATETIME_FORMAT': '%Y-%m-%d %H:%M:%S',
}

# JWT
SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(minutes=60),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=7),
    'ROTATE_REFRESH_TOKENS': True,
    'BLACKLIST_AFTER_ROTATION': True,
}

# CORS
CORS_ALLOWED_ORIGINS = config('CORS_ALLOWED_ORIGINS', default='', cast=Csv())
CSRF_TRUSTED_ORIGINS = config('CSRF_TRUSTED_ORIGINS', default='', cast=Csv())

# Allauth
ACCOUNT_AUTHENTICATION_METHOD = 'email'
ACCOUNT_EMAIL_REQUIRED = True
ACCOUNT_UNIQUE_EMAIL = True
ACCOUNT_USERNAME_REQUIRED = False

# Email
EMAIL_BACKEND = 'django.core.mail.backends.console.EmailBackend' if DEBUG else 'django.core.mail.backends.smtp.EmailBackend'
EMAIL_HOST = config('EMAIL_HOST', default='')
EMAIL_PORT = config('EMAIL_PORT', default=587, cast=int)
EMAIL_HOST_USER = config('EMAIL_HOST_USER', default='')
EMAIL_HOST_PASSWORD = config('EMAIL_HOST_PASSWORD', default='')
EMAIL_USE_TLS = True
DEFAULT_FROM_EMAIL = config('DEFAULT_FROM_EMAIL', default='noreply@ezvenues.com')

# Frontend URL (for emails, redirects)
FRONTEND_URL = config('FRONTEND_URL', default='http://localhost:3000')

# DRF Spectacular
SPECTACULAR_SETTINGS = {
    'TITLE': 'Aagosh API',
    'DESCRIPTION': 'Event Marketplace Platform — Vendor & Venue Discovery',
    'VERSION': '1.0.0',
}

# File upload
DATA_UPLOAD_MAX_MEMORY_SIZE = 104857600  # 100MB
```

- [ ] **Step 6: Configure config/urls.py**

```python
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('accounts.urls')),
    path('api/', include('categories.urls')),
    path('api/', include('cities.urls')),
    path('api/', include('venues.urls')),
    path('api/', include('vendors.urls')),
    path('api/', include('leads.urls')),
    path('api/', include('banners.urls')),
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
```

- [ ] **Step 7: Create the PostgreSQL database**

```bash
createdb aagosh
```

- [ ] **Step 8: Verify the project starts**

```bash
cd backend
python manage.py check
```

Expected: `System check identified no issues` (will show warnings about missing apps until they're created — that's fine, we create them next).

- [ ] **Step 9: Commit**

```bash
git add backend/manage.py backend/config/ backend/requirements.txt backend/.env.example
git commit -m "feat: scaffold Django project with config and dependencies"
```

Note: Do NOT commit `.env`.

---

## Task 2: Accounts App — Custom User Model

**Files:**
- Create: `backend/accounts/__init__.py`
- Create: `backend/accounts/apps.py`
- Create: `backend/accounts/models.py`
- Create: `backend/accounts/admin.py`
- Create: `backend/accounts/serializers.py`
- Create: `backend/accounts/views.py`
- Create: `backend/accounts/services.py`
- Create: `backend/accounts/urls.py`

- [ ] **Step 1: Create the accounts app**

```bash
cd backend
python manage.py startapp accounts
```

- [ ] **Step 2: Write the CustomUser model**

`backend/accounts/models.py`:

```python
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models


class CustomUserManager(BaseUserManager):
    def create_user(self, phone=None, email=None, password=None, **extra_fields):
        if not phone and not email:
            raise ValueError('User must have a phone number or email')
        if email:
            email = self.normalize_email(email)
        user = self.model(phone=phone, email=email, **extra_fields)
        if password:
            user.set_password(password)
        else:
            user.set_unusable_password()
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('role', CustomUser.Role.ADMIN)
        return self.create_user(email=email, password=password, **extra_fields)


class CustomUser(AbstractBaseUser, PermissionsMixin):
    class Role(models.TextChoices):
        USER = 'user', 'User'
        VENDOR = 'vendor', 'Vendor'
        ADMIN = 'admin', 'Admin'

    email = models.EmailField(unique=True, null=True, blank=True)
    phone = models.CharField(max_length=15, unique=True, null=True, blank=True)
    name = models.CharField(max_length=255, blank=True)
    role = models.CharField(max_length=10, choices=Role.choices, default=Role.USER)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    is_approved = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = CustomUserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = []

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.email or self.phone or str(self.pk)
```

Key decisions:
- `phone` and `email` are both optional but at least one is required (users login with phone, vendors with email)
- `is_approved` defaults to `True` for regular users, set to `False` for new vendor registrations
- `role` uses TextChoices for user/vendor/admin

- [ ] **Step 3: Register in admin**

`backend/accounts/admin.py`:

```python
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import CustomUser


@admin.register(CustomUser)
class CustomUserAdmin(BaseUserAdmin):
    list_display = ('email', 'phone', 'name', 'role', 'is_active', 'is_approved', 'created_at')
    list_filter = ('role', 'is_active', 'is_approved')
    search_fields = ('email', 'phone', 'name')
    ordering = ('-created_at',)
    fieldsets = (
        (None, {'fields': ('email', 'phone', 'password')}),
        ('Personal info', {'fields': ('name',)}),
        ('Permissions', {'fields': ('role', 'is_active', 'is_approved', 'is_staff', 'is_superuser')}),
    )
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('email', 'phone', 'password1', 'password2', 'role'),
        }),
    )
```

- [ ] **Step 4: Run makemigrations and migrate**

```bash
cd backend
python manage.py makemigrations accounts
python manage.py migrate
```

Expected: Migration `0001_initial.py` created and applied.

- [ ] **Step 5: Create superuser and verify**

```bash
cd backend
python manage.py createsuperuser
```

Enter email and password when prompted. Then verify:

```bash
python manage.py runserver
```

Visit `http://localhost:8000/admin/` and log in.

- [ ] **Step 6: Write OTP auth serializers**

`backend/accounts/serializers.py`:

```python
from rest_framework import serializers
from .models import CustomUser


class OTPRequestSerializer(serializers.Serializer):
    phone = serializers.CharField(max_length=15)


class OTPVerifySerializer(serializers.Serializer):
    phone = serializers.CharField(max_length=15)
    otp = serializers.CharField(max_length=6)


class VendorRegisterSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=8)
    name = serializers.CharField(max_length=255)

    def validate_email(self, value):
        if CustomUser.objects.filter(email=value).exists():
            raise serializers.ValidationError('Email already registered.')
        return value


class VendorLoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomUser
        fields = ('id', 'email', 'phone', 'name', 'role', 'is_approved', 'created_at')
        read_only_fields = fields


class UserListSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomUser
        fields = ('id', 'email', 'phone', 'name', 'role', 'is_approved', 'created_at', 'last_login')
        read_only_fields = fields
```

- [ ] **Step 7: Write auth services**

`backend/accounts/services.py`:

```python
from django.contrib.auth import authenticate
from rest_framework_simplejwt.tokens import RefreshToken
from .models import CustomUser


FIXED_OTP = '123456'


def get_tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }


def request_otp(phone):
    """Send OTP to phone number. Currently uses fixed OTP."""
    # TODO: Integrate MSG91 later
    return True


def verify_otp(phone, otp):
    """Verify OTP and return or create user with tokens."""
    if otp != FIXED_OTP:
        return None

    user, created = CustomUser.objects.get_or_create(
        phone=phone,
        defaults={'role': CustomUser.Role.USER}
    )
    tokens = get_tokens_for_user(user)
    return {'user': user, 'tokens': tokens, 'created': created}


def register_vendor(email, password, name):
    """Register a new vendor account (pending approval)."""
    user = CustomUser.objects.create_user(
        email=email,
        password=password,
        name=name,
        role=CustomUser.Role.VENDOR,
        is_approved=False,
    )
    return user


def login_vendor(email, password):
    """Authenticate vendor and return tokens."""
    user = authenticate(email=email, password=password)
    if user is None:
        return None
    if user.role != CustomUser.Role.VENDOR:
        return None
    if not user.is_approved:
        return {'error': 'Account pending approval'}
    tokens = get_tokens_for_user(user)
    return {'user': user, 'tokens': tokens}
```

- [ ] **Step 8: Write auth views**

`backend/accounts/views.py`:

```python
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
```

- [ ] **Step 9: Write permissions**

`backend/config/permissions.py`:

```python
from rest_framework.permissions import BasePermission


class IsAdmin(BasePermission):
    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == 'admin'
        )


class IsVendor(BasePermission):
    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == 'vendor'
            and request.user.is_approved
        )


class IsAdminOrVendorOwner(BasePermission):
    """Vendor can access own objects, admin can access all."""
    def has_object_permission(self, request, view, obj):
        if request.user.role == 'admin':
            return True
        return hasattr(obj, 'user') and obj.user == request.user


class IsAdminOrReadOnly(BasePermission):
    def has_permission(self, request, view):
        if request.method in ('GET', 'HEAD', 'OPTIONS'):
            return True
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == 'admin'
        )
```

- [ ] **Step 10: Write accounts URLs**

`backend/accounts/urls.py`:

```python
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AuthViewSet, UserViewSet

router = DefaultRouter()
router.register('auth', AuthViewSet, basename='auth')
router.register('users', UserViewSet, basename='users')

urlpatterns = [
    path('', include(router.urls)),
]
```

- [ ] **Step 11: Verify migrations and server**

```bash
cd backend
python manage.py makemigrations
python manage.py migrate
python manage.py runserver
```

Visit `http://localhost:8000/api/docs/` to verify Swagger loads.

- [ ] **Step 12: Commit**

```bash
git add backend/accounts/ backend/config/permissions.py
git commit -m "feat: add accounts app with OTP auth, vendor auth, and user management"
```

---

## Task 3: Cities App

**Files:**
- Create: `backend/cities/__init__.py`
- Create: `backend/cities/apps.py`
- Create: `backend/cities/models.py`
- Create: `backend/cities/serializers.py`
- Create: `backend/cities/views.py`
- Create: `backend/cities/admin.py`
- Create: `backend/cities/urls.py`

- [ ] **Step 1: Create the cities app**

```bash
cd backend
python manage.py startapp cities
```

- [ ] **Step 2: Write City model**

`backend/cities/models.py`:

```python
from django.db import models


class City(models.Model):
    name = models.CharField(max_length=255, unique=True)
    slug = models.SlugField(max_length=255, unique=True)
    is_active = models.BooleanField(default=True)
    order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['order', 'name']
        verbose_name_plural = 'cities'

    def __str__(self):
        return self.name
```

- [ ] **Step 3: Write serializers**

`backend/cities/serializers.py`:

```python
from rest_framework import serializers
from .models import City


class CitySerializer(serializers.ModelSerializer):
    class Meta:
        model = City
        fields = ('id', 'name', 'slug', 'is_active', 'order')


class CityListSerializer(serializers.ModelSerializer):
    class Meta:
        model = City
        fields = ('id', 'name', 'slug')
```

- [ ] **Step 4: Write views**

`backend/cities/views.py`:

```python
from rest_framework import viewsets
from config.permissions import IsAdminOrReadOnly
from .models import City
from .serializers import CitySerializer, CityListSerializer


class CityViewSet(viewsets.ModelViewSet):
    queryset = City.objects.all()
    permission_classes = [IsAdminOrReadOnly]
    search_fields = ['name']
    lookup_field = 'slug'

    def get_serializer_class(self):
        if self.action == 'list':
            return CityListSerializer
        return CitySerializer

    def get_queryset(self):
        qs = super().get_queryset()
        if self.action == 'list' and not (
            self.request.user.is_authenticated and self.request.user.role == 'admin'
        ):
            qs = qs.filter(is_active=True)
        return qs
```

- [ ] **Step 5: Register admin**

`backend/cities/admin.py`:

```python
from django.contrib import admin
from .models import City


@admin.register(City)
class CityAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'is_active', 'order')
    list_editable = ('is_active', 'order')
    prepopulated_fields = {'slug': ('name',)}
```

- [ ] **Step 6: Write URLs**

`backend/cities/urls.py`:

```python
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CityViewSet

router = DefaultRouter()
router.register('cities', CityViewSet, basename='cities')

urlpatterns = [
    path('', include(router.urls)),
]
```

- [ ] **Step 7: Migrate and verify**

```bash
cd backend
python manage.py makemigrations cities
python manage.py migrate
python manage.py runserver
```

Verify `http://localhost:8000/api/cities/` returns empty list.

- [ ] **Step 8: Commit**

```bash
git add backend/cities/
git commit -m "feat: add cities app with CRUD and admin"
```

---

## Task 4: Categories App

**Files:**
- Create: `backend/categories/__init__.py`
- Create: `backend/categories/apps.py`
- Create: `backend/categories/models.py`
- Create: `backend/categories/serializers.py`
- Create: `backend/categories/views.py`
- Create: `backend/categories/admin.py`
- Create: `backend/categories/urls.py`

- [ ] **Step 1: Create the categories app**

```bash
cd backend
python manage.py startapp categories
```

- [ ] **Step 2: Write Category and SubCategory models**

`backend/categories/models.py`:

```python
from django.db import models


class Category(models.Model):
    class Type(models.TextChoices):
        VENUE = 'venue', 'Venue'
        VENDOR = 'vendor', 'Vendor'

    name = models.CharField(max_length=255)
    slug = models.SlugField(max_length=255)
    type = models.CharField(max_length=10, choices=Type.choices)
    icon = models.ImageField(upload_to='categories/icons/', blank=True)
    order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['order', 'name']
        verbose_name_plural = 'categories'
        constraints = [
            models.UniqueConstraint(fields=['slug', 'type'], name='unique_category_slug_type'),
        ]

    def __str__(self):
        return f'{self.name} ({self.get_type_display()})'


class SubCategory(models.Model):
    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name='subcategories')
    name = models.CharField(max_length=255)
    slug = models.SlugField(max_length=255)
    order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['order', 'name']
        verbose_name_plural = 'subcategories'
        constraints = [
            models.UniqueConstraint(fields=['slug', 'category'], name='unique_subcategory_slug_category'),
        ]

    def __str__(self):
        return f'{self.category.name} > {self.name}'
```

- [ ] **Step 3: Write serializers**

`backend/categories/serializers.py`:

```python
from rest_framework import serializers
from .models import Category, SubCategory


class SubCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = SubCategory
        fields = ('id', 'name', 'slug', 'order', 'is_active')


class SubCategoryCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = SubCategory
        fields = ('id', 'category', 'name', 'slug', 'order', 'is_active')


class CategoryListSerializer(serializers.ModelSerializer):
    subcategories = SubCategorySerializer(many=True, read_only=True)

    class Meta:
        model = Category
        fields = ('id', 'name', 'slug', 'type', 'icon', 'order', 'subcategories')


class CategorySerializer(serializers.ModelSerializer):
    subcategories = SubCategorySerializer(many=True, read_only=True)

    class Meta:
        model = Category
        fields = ('id', 'name', 'slug', 'type', 'icon', 'order', 'is_active', 'subcategories')
```

- [ ] **Step 4: Write views**

`backend/categories/views.py`:

```python
from rest_framework import viewsets
from config.permissions import IsAdminOrReadOnly
from .models import Category, SubCategory
from .serializers import (
    CategorySerializer,
    CategoryListSerializer,
    SubCategorySerializer,
    SubCategoryCreateSerializer,
)


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.prefetch_related('subcategories')
    permission_classes = [IsAdminOrReadOnly]
    filterset_fields = ['type']
    search_fields = ['name']
    lookup_field = 'slug'

    def get_serializer_class(self):
        if self.action == 'list':
            return CategoryListSerializer
        return CategorySerializer

    def get_queryset(self):
        qs = super().get_queryset()
        if self.action == 'list' and not (
            self.request.user.is_authenticated and self.request.user.role == 'admin'
        ):
            qs = qs.filter(is_active=True, subcategories__is_active=True).distinct()
        return qs


class SubCategoryViewSet(viewsets.ModelViewSet):
    queryset = SubCategory.objects.select_related('category')
    permission_classes = [IsAdminOrReadOnly]
    filterset_fields = ['category', 'is_active']
    search_fields = ['name']

    def get_serializer_class(self):
        if self.action in ('create', 'update', 'partial_update'):
            return SubCategoryCreateSerializer
        return SubCategorySerializer
```

- [ ] **Step 5: Register admin**

`backend/categories/admin.py`:

```python
from django.contrib import admin
from .models import Category, SubCategory


class SubCategoryInline(admin.TabularInline):
    model = SubCategory
    extra = 1
    prepopulated_fields = {'slug': ('name',)}


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'type', 'is_active', 'order')
    list_filter = ('type', 'is_active')
    list_editable = ('is_active', 'order')
    prepopulated_fields = {'slug': ('name',)}
    inlines = [SubCategoryInline]


@admin.register(SubCategory)
class SubCategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'is_active', 'order')
    list_filter = ('category__type', 'category', 'is_active')
    list_editable = ('is_active', 'order')
    prepopulated_fields = {'slug': ('name',)}
```

- [ ] **Step 6: Write URLs**

`backend/categories/urls.py`:

```python
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CategoryViewSet, SubCategoryViewSet

router = DefaultRouter()
router.register('categories', CategoryViewSet, basename='categories')
router.register('subcategories', SubCategoryViewSet, basename='subcategories')

urlpatterns = [
    path('', include(router.urls)),
]
```

- [ ] **Step 7: Migrate and verify**

```bash
cd backend
python manage.py makemigrations categories
python manage.py migrate
python manage.py runserver
```

Verify `http://localhost:8000/api/categories/` and `http://localhost:8000/api/subcategories/` return empty lists.

- [ ] **Step 8: Commit**

```bash
git add backend/categories/
git commit -m "feat: add categories app with hierarchical category/subcategory structure"
```

---

## Task 5: Venues App

**Files:**
- Create: `backend/venues/__init__.py`
- Create: `backend/venues/apps.py`
- Create: `backend/venues/models.py`
- Create: `backend/venues/serializers.py`
- Create: `backend/venues/views.py`
- Create: `backend/venues/filters.py`
- Create: `backend/venues/services.py`
- Create: `backend/venues/admin.py`
- Create: `backend/venues/urls.py`

- [ ] **Step 1: Create the venues app**

```bash
cd backend
python manage.py startapp venues
```

- [ ] **Step 2: Write Venue and VenueImage models**

`backend/venues/models.py`:

```python
from django.db import models
from django.conf import settings


class Venue(models.Model):
    class Status(models.TextChoices):
        DRAFT = 'draft', 'Draft'
        PENDING = 'pending', 'Pending Review'
        PUBLISHED = 'published', 'Published'
        REJECTED = 'rejected', 'Rejected'

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='venues')
    title = models.CharField(max_length=255)
    slug = models.SlugField(max_length=255, unique=True)
    description = models.TextField(blank=True)
    category = models.ForeignKey('categories.Category', on_delete=models.PROTECT, related_name='venues')
    subcategory = models.ForeignKey(
        'categories.SubCategory', on_delete=models.SET_NULL, null=True, blank=True, related_name='venues'
    )
    city = models.ForeignKey('cities.City', on_delete=models.PROTECT, related_name='venues')
    address = models.TextField(blank=True)
    phone = models.CharField(max_length=15, blank=True)
    whatsapp = models.CharField(max_length=15, blank=True)
    email = models.EmailField(blank=True)
    budget_min = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    budget_max = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    capacity = models.PositiveIntegerField(null=True, blank=True)
    rooms_available = models.PositiveIntegerField(null=True, blank=True)
    amenities = models.JSONField(default=list, blank=True)
    rating = models.DecimalField(max_digits=3, decimal_places=2, default=0)
    is_featured = models.BooleanField(default=False)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.DRAFT)
    rejection_reason = models.TextField(blank=True)
    view_count = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.title


class VenueImage(models.Model):
    venue = models.ForeignKey(Venue, on_delete=models.CASCADE, related_name='images')
    image = models.ImageField(upload_to='venues/images/')
    is_primary = models.BooleanField(default=False)
    order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['order']

    def __str__(self):
        return f'{self.venue.title} - Image {self.order}'
```

- [ ] **Step 3: Write filters**

`backend/venues/filters.py`:

```python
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
```

- [ ] **Step 4: Write serializers**

`backend/venues/serializers.py`:

```python
from rest_framework import serializers
from .models import Venue, VenueImage


class VenueImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = VenueImage
        fields = ('id', 'image', 'is_primary', 'order')


class VenueListSerializer(serializers.ModelSerializer):
    city_name = serializers.CharField(source='city.name', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    subcategory_name = serializers.CharField(source='subcategory.name', read_only=True, default=None)
    primary_image = serializers.SerializerMethodField()

    class Meta:
        model = Venue
        fields = (
            'id', 'title', 'slug', 'city_name', 'category_name', 'subcategory_name',
            'budget_min', 'budget_max', 'capacity', 'rating', 'is_featured', 'primary_image',
        )

    def get_primary_image(self, obj):
        img = obj.images.filter(is_primary=True).first()
        if img:
            return VenueImageSerializer(img).data
        img = obj.images.first()
        return VenueImageSerializer(img).data if img else None


class VenueDetailSerializer(serializers.ModelSerializer):
    images = VenueImageSerializer(many=True, read_only=True)
    city_name = serializers.CharField(source='city.name', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    subcategory_name = serializers.CharField(source='subcategory.name', read_only=True, default=None)
    contact = serializers.SerializerMethodField()

    class Meta:
        model = Venue
        fields = (
            'id', 'title', 'slug', 'description', 'city_name', 'category_name',
            'subcategory_name', 'address', 'budget_min', 'budget_max', 'capacity',
            'rooms_available', 'amenities', 'rating', 'is_featured', 'images',
            'contact', 'view_count', 'created_at',
        )

    def get_contact(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return {
                'phone': obj.phone,
                'whatsapp': obj.whatsapp,
                'email': obj.email,
            }
        return None


class VenueCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Venue
        fields = (
            'title', 'slug', 'description', 'category', 'subcategory', 'city',
            'address', 'phone', 'whatsapp', 'email', 'budget_min', 'budget_max',
            'capacity', 'rooms_available', 'amenities',
        )

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        validated_data['status'] = Venue.Status.PENDING
        return super().create(validated_data)


class VenueAdminSerializer(serializers.ModelSerializer):
    images = VenueImageSerializer(many=True, read_only=True)

    class Meta:
        model = Venue
        fields = '__all__'
        read_only_fields = ('user', 'view_count', 'created_at', 'updated_at')
```

- [ ] **Step 5: Write services**

`backend/venues/services.py`:

```python
from .models import Venue


def approve_venue(venue_id):
    venue = Venue.objects.get(pk=venue_id)
    venue.status = Venue.Status.PUBLISHED
    venue.rejection_reason = ''
    venue.save(update_fields=['status', 'rejection_reason', 'updated_at'])
    return venue


def reject_venue(venue_id, reason):
    venue = Venue.objects.get(pk=venue_id)
    venue.status = Venue.Status.REJECTED
    venue.rejection_reason = reason
    venue.save(update_fields=['status', 'rejection_reason', 'updated_at'])
    return venue


def increment_view_count(venue_id):
    Venue.objects.filter(pk=venue_id).update(view_count=models.F('view_count') + 1)
```

Fix the import — `backend/venues/services.py` needs `from django.db import models` at the top:

```python
from django.db import models
from .models import Venue


def approve_venue(venue_id):
    venue = Venue.objects.get(pk=venue_id)
    venue.status = Venue.Status.PUBLISHED
    venue.rejection_reason = ''
    venue.save(update_fields=['status', 'rejection_reason', 'updated_at'])
    return venue


def reject_venue(venue_id, reason):
    venue = Venue.objects.get(pk=venue_id)
    venue.status = Venue.Status.REJECTED
    venue.rejection_reason = reason
    venue.save(update_fields=['status', 'rejection_reason', 'updated_at'])
    return venue


def increment_view_count(venue_id):
    Venue.objects.filter(pk=venue_id).update(view_count=models.F('view_count') + 1)
```

- [ ] **Step 6: Write views**

`backend/venues/views.py`:

```python
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from config.permissions import IsAdmin, IsVendor, IsAdminOrVendorOwner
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
```

- [ ] **Step 7: Register admin**

`backend/venues/admin.py`:

```python
from django.contrib import admin
from .models import Venue, VenueImage


class VenueImageInline(admin.TabularInline):
    model = VenueImage
    extra = 1


@admin.register(Venue)
class VenueAdmin(admin.ModelAdmin):
    list_display = ('title', 'city', 'category', 'status', 'rating', 'is_featured', 'created_at')
    list_filter = ('status', 'city', 'category', 'is_featured')
    search_fields = ('title', 'description')
    prepopulated_fields = {'slug': ('title',)}
    inlines = [VenueImageInline]
```

- [ ] **Step 8: Write URLs**

`backend/venues/urls.py`:

```python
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
```

- [ ] **Step 9: Migrate and verify**

```bash
cd backend
python manage.py makemigrations venues
python manage.py migrate
python manage.py runserver
```

Verify `http://localhost:8000/api/venues/` returns empty list. Check Swagger at `/api/docs/`.

- [ ] **Step 10: Commit**

```bash
git add backend/venues/
git commit -m "feat: add venues app with public, vendor, and admin endpoints"
```

---

## Task 6: Vendors App

**Files:**
- Create: `backend/vendors/__init__.py`
- Create: `backend/vendors/apps.py`
- Create: `backend/vendors/models.py`
- Create: `backend/vendors/serializers.py`
- Create: `backend/vendors/views.py`
- Create: `backend/vendors/filters.py`
- Create: `backend/vendors/services.py`
- Create: `backend/vendors/admin.py`
- Create: `backend/vendors/urls.py`

- [ ] **Step 1: Create the vendors app**

```bash
cd backend
python manage.py startapp vendors
```

- [ ] **Step 2: Write Vendor and VendorImage models**

`backend/vendors/models.py`:

```python
from django.db import models
from django.conf import settings


class Vendor(models.Model):
    class Status(models.TextChoices):
        DRAFT = 'draft', 'Draft'
        PENDING = 'pending', 'Pending Review'
        PUBLISHED = 'published', 'Published'
        REJECTED = 'rejected', 'Rejected'

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='vendor_listings')
    title = models.CharField(max_length=255)
    slug = models.SlugField(max_length=255, unique=True)
    description = models.TextField(blank=True)
    category = models.ForeignKey('categories.Category', on_delete=models.PROTECT, related_name='vendor_listings')
    subcategory = models.ForeignKey(
        'categories.SubCategory', on_delete=models.SET_NULL, null=True, blank=True, related_name='vendor_listings'
    )
    city = models.ForeignKey('cities.City', on_delete=models.PROTECT, related_name='vendor_listings')
    address = models.TextField(blank=True)
    phone = models.CharField(max_length=15, blank=True)
    whatsapp = models.CharField(max_length=15, blank=True)
    email = models.EmailField(blank=True)
    budget_min = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    budget_max = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    services_offered = models.JSONField(default=list, blank=True)
    rating = models.DecimalField(max_digits=3, decimal_places=2, default=0)
    is_verified = models.BooleanField(default=False)
    is_featured = models.BooleanField(default=False)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.DRAFT)
    rejection_reason = models.TextField(blank=True)
    view_count = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.title


class VendorImage(models.Model):
    vendor = models.ForeignKey(Vendor, on_delete=models.CASCADE, related_name='images')
    image = models.ImageField(upload_to='vendors/images/')
    is_primary = models.BooleanField(default=False)
    order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['order']

    def __str__(self):
        return f'{self.vendor.title} - Image {self.order}'
```

- [ ] **Step 3: Write filters**

`backend/vendors/filters.py`:

```python
import django_filters
from .models import Vendor


class VendorFilter(django_filters.FilterSet):
    budget_min = django_filters.NumberFilter(field_name='budget_min', lookup_expr='gte')
    budget_max = django_filters.NumberFilter(field_name='budget_max', lookup_expr='lte')
    rating_min = django_filters.NumberFilter(field_name='rating', lookup_expr='gte')
    is_verified = django_filters.BooleanFilter(field_name='is_verified')
    city = django_filters.CharFilter(field_name='city__slug')
    category = django_filters.CharFilter(field_name='category__slug')
    subcategory = django_filters.CharFilter(field_name='subcategory__slug')

    class Meta:
        model = Vendor
        fields = []
```

- [ ] **Step 4: Write serializers**

`backend/vendors/serializers.py`:

```python
from rest_framework import serializers
from .models import Vendor, VendorImage


class VendorImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = VendorImage
        fields = ('id', 'image', 'is_primary', 'order')


class VendorListSerializer(serializers.ModelSerializer):
    city_name = serializers.CharField(source='city.name', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    subcategory_name = serializers.CharField(source='subcategory.name', read_only=True, default=None)
    primary_image = serializers.SerializerMethodField()

    class Meta:
        model = Vendor
        fields = (
            'id', 'title', 'slug', 'city_name', 'category_name', 'subcategory_name',
            'budget_min', 'budget_max', 'rating', 'is_verified', 'is_featured', 'primary_image',
        )

    def get_primary_image(self, obj):
        img = obj.images.filter(is_primary=True).first()
        if img:
            return VendorImageSerializer(img).data
        img = obj.images.first()
        return VendorImageSerializer(img).data if img else None


class VendorDetailSerializer(serializers.ModelSerializer):
    images = VendorImageSerializer(many=True, read_only=True)
    city_name = serializers.CharField(source='city.name', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    subcategory_name = serializers.CharField(source='subcategory.name', read_only=True, default=None)
    contact = serializers.SerializerMethodField()

    class Meta:
        model = Vendor
        fields = (
            'id', 'title', 'slug', 'description', 'city_name', 'category_name',
            'subcategory_name', 'address', 'budget_min', 'budget_max',
            'services_offered', 'rating', 'is_verified', 'is_featured', 'images',
            'contact', 'view_count', 'created_at',
        )

    def get_contact(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return {
                'phone': obj.phone,
                'whatsapp': obj.whatsapp,
                'email': obj.email,
            }
        return None


class VendorCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Vendor
        fields = (
            'title', 'slug', 'description', 'category', 'subcategory', 'city',
            'address', 'phone', 'whatsapp', 'email', 'budget_min', 'budget_max',
            'services_offered',
        )

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        validated_data['status'] = Vendor.Status.PENDING
        return super().create(validated_data)


class VendorAdminSerializer(serializers.ModelSerializer):
    images = VendorImageSerializer(many=True, read_only=True)

    class Meta:
        model = Vendor
        fields = '__all__'
        read_only_fields = ('user', 'view_count', 'created_at', 'updated_at')
```

- [ ] **Step 5: Write services**

`backend/vendors/services.py`:

```python
from django.db import models
from .models import Vendor


def approve_vendor_listing(vendor_id):
    vendor = Vendor.objects.get(pk=vendor_id)
    vendor.status = Vendor.Status.PUBLISHED
    vendor.rejection_reason = ''
    vendor.save(update_fields=['status', 'rejection_reason', 'updated_at'])
    return vendor


def reject_vendor_listing(vendor_id, reason):
    vendor = Vendor.objects.get(pk=vendor_id)
    vendor.status = Vendor.Status.REJECTED
    vendor.rejection_reason = reason
    vendor.save(update_fields=['status', 'rejection_reason', 'updated_at'])
    return vendor


def increment_view_count(vendor_id):
    Vendor.objects.filter(pk=vendor_id).update(view_count=models.F('view_count') + 1)
```

- [ ] **Step 6: Write views**

`backend/vendors/views.py`:

```python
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
```

- [ ] **Step 7: Register admin**

`backend/vendors/admin.py`:

```python
from django.contrib import admin
from .models import Vendor, VendorImage


class VendorImageInline(admin.TabularInline):
    model = VendorImage
    extra = 1


@admin.register(Vendor)
class VendorAdmin(admin.ModelAdmin):
    list_display = ('title', 'city', 'category', 'status', 'rating', 'is_verified', 'is_featured', 'created_at')
    list_filter = ('status', 'city', 'category', 'is_verified', 'is_featured')
    search_fields = ('title', 'description')
    prepopulated_fields = {'slug': ('title',)}
    inlines = [VendorImageInline]
```

- [ ] **Step 8: Write URLs**

`backend/vendors/urls.py`:

```python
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
```

- [ ] **Step 9: Migrate and verify**

```bash
cd backend
python manage.py makemigrations vendors
python manage.py migrate
python manage.py runserver
```

Verify `http://localhost:8000/api/vendors/` returns empty list.

- [ ] **Step 10: Commit**

```bash
git add backend/vendors/
git commit -m "feat: add vendors app with public, vendor, and admin endpoints"
```

---

## Task 7: Leads App

**Files:**
- Create: `backend/leads/__init__.py`
- Create: `backend/leads/apps.py`
- Create: `backend/leads/models.py`
- Create: `backend/leads/serializers.py`
- Create: `backend/leads/views.py`
- Create: `backend/leads/services.py`
- Create: `backend/leads/admin.py`
- Create: `backend/leads/urls.py`

- [ ] **Step 1: Create the leads app**

```bash
cd backend
python manage.py startapp leads
```

- [ ] **Step 2: Write Lead model**

`backend/leads/models.py`:

```python
from django.db import models
from django.conf import settings


class Lead(models.Model):
    class Method(models.TextChoices):
        CALL = 'call', 'Call'
        WHATSAPP = 'whatsapp', 'WhatsApp'
        CONCIERGE = 'concierge', 'Concierge'

    class Status(models.TextChoices):
        NEW = 'new', 'New'
        IN_PROGRESS = 'in_progress', 'In Progress'
        CLOSED = 'closed', 'Closed'

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='leads')
    venue = models.ForeignKey(
        'venues.Venue', on_delete=models.SET_NULL, null=True, blank=True, related_name='leads'
    )
    vendor = models.ForeignKey(
        'vendors.Vendor', on_delete=models.SET_NULL, null=True, blank=True, related_name='leads'
    )
    method = models.CharField(max_length=10, choices=Method.choices)
    status = models.CharField(max_length=15, choices=Status.choices, default=Status.NEW)
    requirements = models.TextField(blank=True)
    event_date = models.DateField(null=True, blank=True)
    guest_count = models.PositiveIntegerField(null=True, blank=True)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        target = self.venue or self.vendor
        return f'{self.user} → {target} ({self.get_method_display()})'

    def clean(self):
        from django.core.exceptions import ValidationError
        if not self.venue and not self.vendor:
            raise ValidationError('Lead must be linked to either a venue or a vendor.')
        if self.venue and self.vendor:
            raise ValidationError('Lead cannot be linked to both a venue and a vendor.')
```

- [ ] **Step 3: Write serializers**

`backend/leads/serializers.py`:

```python
from rest_framework import serializers
from .models import Lead


class LeadCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Lead
        fields = ('venue', 'vendor', 'method', 'requirements', 'event_date', 'guest_count')

    def validate(self, data):
        if not data.get('venue') and not data.get('vendor'):
            raise serializers.ValidationError('Must specify either venue or vendor.')
        if data.get('venue') and data.get('vendor'):
            raise serializers.ValidationError('Cannot specify both venue and vendor.')
        if data.get('method') == Lead.Method.CONCIERGE and not data.get('requirements'):
            raise serializers.ValidationError('Requirements are required for concierge requests.')
        return data

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class LeadListSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.name', read_only=True)
    user_phone = serializers.CharField(source='user.phone', read_only=True)
    venue_title = serializers.CharField(source='venue.title', read_only=True, default=None)
    vendor_title = serializers.CharField(source='vendor.title', read_only=True, default=None)

    class Meta:
        model = Lead
        fields = (
            'id', 'user_name', 'user_phone', 'venue_title', 'vendor_title',
            'method', 'status', 'created_at',
        )


class LeadDetailSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.name', read_only=True)
    user_phone = serializers.CharField(source='user.phone', read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True, default=None)
    venue_title = serializers.CharField(source='venue.title', read_only=True, default=None)
    vendor_title = serializers.CharField(source='vendor.title', read_only=True, default=None)

    class Meta:
        model = Lead
        fields = (
            'id', 'user_name', 'user_phone', 'user_email', 'venue_title', 'vendor_title',
            'method', 'status', 'requirements', 'event_date', 'guest_count', 'notes',
            'created_at', 'updated_at',
        )


class LeadAdminUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Lead
        fields = ('status', 'notes')
```

- [ ] **Step 4: Write email notification service**

`backend/leads/services.py`:

```python
from django.core.mail import send_mail
from django.conf import settings
from .models import Lead


def create_lead(user, venue=None, vendor=None, method='call', requirements='', event_date=None, guest_count=None):
    """Create a lead and send notifications."""
    lead = Lead.objects.create(
        user=user,
        venue=venue,
        vendor=vendor,
        method=method,
        requirements=requirements,
        event_date=event_date,
        guest_count=guest_count,
    )

    if method in (Lead.Method.CALL, Lead.Method.WHATSAPP):
        _notify_vendor_of_lead(lead)
    elif method == Lead.Method.CONCIERGE:
        _notify_admin_of_concierge(lead)

    return lead


def _notify_vendor_of_lead(lead):
    """Send email to vendor when a user reveals their contact info."""
    target = lead.venue or lead.vendor
    if not target or not target.email:
        return

    subject = f'New lead from EZvenues - {lead.user.name or lead.user.phone}'
    message = (
        f'A person with phone number {lead.user.phone or "N/A"} '
        f'and name {lead.user.name or "N/A"} has enquired about '
        f'{target.title} via {lead.get_method_display()} '
        f'at {lead.created_at.strftime("%Y-%m-%d %H:%M:%S")}.\n\n'
        f'This lead is brought to you by EZvenues.'
    )

    send_mail(
        subject=subject,
        message=message,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[target.email],
        fail_silently=True,
    )


def _notify_admin_of_concierge(lead):
    """Send email to admin for concierge requests."""
    target = lead.venue or lead.vendor
    subject = f'New concierge request - {lead.user.name or lead.user.phone}'
    message = (
        f'User: {lead.user.name or "N/A"}\n'
        f'Phone: {lead.user.phone or "N/A"}\n'
        f'Target: {target.title if target else "N/A"}\n'
        f'Requirements: {lead.requirements}\n'
        f'Event Date: {lead.event_date or "Not specified"}\n'
        f'Guest Count: {lead.guest_count or "Not specified"}\n\n'
        f'Please follow up with matching venues/vendors.'
    )

    send_mail(
        subject=subject,
        message=message,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[settings.DEFAULT_FROM_EMAIL],
        fail_silently=True,
    )
```

- [ ] **Step 5: Write views**

`backend/leads/views.py`:

```python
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
from .services import create_lead


class LeadCreateViewSet(viewsets.ViewSet):
    """Authenticated users create leads (contact reveal or concierge)."""
    permission_classes = [IsAuthenticated]

    def create(self, request):
        serializer = LeadCreateSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        lead = serializer.save()

        # Send notifications
        target = lead.venue or lead.vendor
        if lead.method in (Lead.Method.CALL, Lead.Method.WHATSAPP):
            from .services import _notify_vendor_of_lead
            _notify_vendor_of_lead(lead)
        elif lead.method == Lead.Method.CONCIERGE:
            from .services import _notify_admin_of_concierge
            _notify_admin_of_concierge(lead)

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
```

Fix the missing import in `VendorLeadViewSet` — add `from django.db import models` at the top:

```python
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


class LeadCreateViewSet(viewsets.ViewSet):
    """Authenticated users create leads (contact reveal or concierge)."""
    permission_classes = [IsAuthenticated]

    def create(self, request):
        serializer = LeadCreateSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        lead = serializer.save()

        from .services import _notify_vendor_of_lead, _notify_admin_of_concierge
        if lead.method in (Lead.Method.CALL, Lead.Method.WHATSAPP):
            _notify_vendor_of_lead(lead)
        elif lead.method == Lead.Method.CONCIERGE:
            _notify_admin_of_concierge(lead)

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
```

- [ ] **Step 6: Register admin**

`backend/leads/admin.py`:

```python
from django.contrib import admin
from .models import Lead


@admin.register(Lead)
class LeadAdmin(admin.ModelAdmin):
    list_display = ('user', 'venue', 'vendor', 'method', 'status', 'created_at')
    list_filter = ('method', 'status', 'created_at')
    search_fields = ('user__name', 'user__phone')
    readonly_fields = ('user', 'venue', 'vendor', 'method', 'requirements', 'created_at')
```

- [ ] **Step 7: Write URLs**

`backend/leads/urls.py`:

```python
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
```

- [ ] **Step 8: Migrate and verify**

```bash
cd backend
python manage.py makemigrations leads
python manage.py migrate
python manage.py runserver
```

Check Swagger at `http://localhost:8000/api/docs/` — verify lead endpoints appear.

- [ ] **Step 9: Commit**

```bash
git add backend/leads/
git commit -m "feat: add leads app with lead creation, vendor inbox, admin management, and email notifications"
```

---

## Task 8: Banners App

**Files:**
- Create: `backend/banners/__init__.py`
- Create: `backend/banners/apps.py`
- Create: `backend/banners/models.py`
- Create: `backend/banners/serializers.py`
- Create: `backend/banners/views.py`
- Create: `backend/banners/admin.py`
- Create: `backend/banners/urls.py`

- [ ] **Step 1: Create the banners app**

```bash
cd backend
python manage.py startapp banners
```

- [ ] **Step 2: Write Banner model**

`backend/banners/models.py`:

```python
from django.db import models


class Banner(models.Model):
    title = models.CharField(max_length=255)
    image = models.ImageField(upload_to='banners/')
    link = models.URLField(blank=True)
    order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['order']

    def __str__(self):
        return self.title
```

- [ ] **Step 3: Write serializers**

`backend/banners/serializers.py`:

```python
from rest_framework import serializers
from .models import Banner


class BannerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Banner
        fields = ('id', 'title', 'image', 'link', 'order', 'is_active')


class BannerListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Banner
        fields = ('id', 'title', 'image', 'link')
```

- [ ] **Step 4: Write views**

`backend/banners/views.py`:

```python
from rest_framework import viewsets
from rest_framework.permissions import AllowAny
from config.permissions import IsAdmin
from .models import Banner
from .serializers import BannerSerializer, BannerListSerializer


class PublicBannerViewSet(viewsets.ReadOnlyModelViewSet):
    """Public: list active banners."""
    queryset = Banner.objects.filter(is_active=True)
    serializer_class = BannerListSerializer
    permission_classes = [AllowAny]
    pagination_class = None


class AdminBannerViewSet(viewsets.ModelViewSet):
    """Admin: full CRUD for banners."""
    queryset = Banner.objects.all()
    serializer_class = BannerSerializer
    permission_classes = [IsAdmin]
```

- [ ] **Step 5: Register admin**

`backend/banners/admin.py`:

```python
from django.contrib import admin
from .models import Banner


@admin.register(Banner)
class BannerAdmin(admin.ModelAdmin):
    list_display = ('title', 'is_active', 'order', 'created_at')
    list_editable = ('is_active', 'order')
```

- [ ] **Step 6: Write URLs**

`backend/banners/urls.py`:

```python
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PublicBannerViewSet, AdminBannerViewSet

router = DefaultRouter()
router.register('banners', PublicBannerViewSet, basename='public-banners')
router.register('admin/banners', AdminBannerViewSet, basename='admin-banners')

urlpatterns = [
    path('', include(router.urls)),
]
```

- [ ] **Step 7: Migrate and verify**

```bash
cd backend
python manage.py makemigrations banners
python manage.py migrate
python manage.py runserver
```

Verify `http://localhost:8000/api/banners/` returns empty list.

- [ ] **Step 8: Commit**

```bash
git add backend/banners/
git commit -m "feat: add banners app with public listing and admin CRUD"
```

---

## Task 9: Admin Vendor Approval & Dashboard Stats

**Files:**
- Modify: `backend/accounts/views.py`
- Modify: `backend/accounts/serializers.py`
- Modify: `backend/accounts/urls.py`

- [ ] **Step 1: Add vendor approval endpoints to accounts views**

Add to `backend/accounts/views.py`:

```python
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
```

- [ ] **Step 2: Update accounts URLs**

Add to `backend/accounts/urls.py`:

```python
from .views import AuthViewSet, UserViewSet, AdminVendorAccountViewSet, AdminDashboardViewSet

router = DefaultRouter()
router.register('auth', AuthViewSet, basename='auth')
router.register('users', UserViewSet, basename='users')
router.register('admin/vendor-accounts', AdminVendorAccountViewSet, basename='admin-vendor-accounts')
router.register('admin/dashboard', AdminDashboardViewSet, basename='admin-dashboard')
```

- [ ] **Step 3: Verify endpoints**

```bash
cd backend
python manage.py runserver
```

Check Swagger at `http://localhost:8000/api/docs/` — verify admin vendor accounts and dashboard endpoints appear.

- [ ] **Step 4: Commit**

```bash
git add backend/accounts/
git commit -m "feat: add admin vendor approval and dashboard stats endpoints"
```

---

## Task 10: Storage Backends & Final Wiring

**Files:**
- Create: `backend/config/storage_backends.py`
- Modify: `backend/config/settings.py` (add storage config)
- Create: `backend/.gitignore`

- [ ] **Step 1: Write storage backends**

`backend/config/storage_backends.py`:

```python
from storages.backends.s3boto3 import S3Boto3Storage


class StaticStorage(S3Boto3Storage):
    location = 'static'
    default_acl = None
    file_overwrite = False


class PublicMediaStorage(S3Boto3Storage):
    location = 'media'
    default_acl = None
    querystring_auth = False
    file_overwrite = False
```

- [ ] **Step 2: Add S3 toggle to settings.py**

Add at the end of `backend/config/settings.py`:

```python
# Storage
USE_S3 = config('USE_S3', default=False, cast=bool)

if USE_S3:
    AWS_ACCESS_KEY_ID = config('AWS_ACCESS_KEY_ID')
    AWS_SECRET_ACCESS_KEY = config('AWS_SECRET_ACCESS_KEY')
    AWS_STORAGE_BUCKET_NAME = config('AWS_STORAGE_BUCKET_NAME')
    AWS_S3_REGION_NAME = config('AWS_S3_REGION_NAME', default='ap-south-1')
    AWS_S3_CUSTOM_DOMAIN = f'{AWS_STORAGE_BUCKET_NAME}.s3.amazonaws.com'
    AWS_DEFAULT_ACL = None
    AWS_S3_OBJECT_PARAMETERS = {'CacheControl': 'max-age=86400'}
    STORAGES = {
        'default': {'BACKEND': 'config.storage_backends.PublicMediaStorage'},
        'staticfiles': {'BACKEND': 'config.storage_backends.StaticStorage'},
    }
    STATIC_URL = f'https://{AWS_S3_CUSTOM_DOMAIN}/static/'
    MEDIA_URL = f'https://{AWS_S3_CUSTOM_DOMAIN}/media/'
```

- [ ] **Step 3: Create .gitignore**

`backend/.gitignore`:

```
__pycache__/
*.py[cod]
*.pyo
*.egg-info/
dist/
build/
*.egg
.env
db.sqlite3
media/
staticfiles/
venv/
.venv/
*.log
.DS_Store
```

- [ ] **Step 4: Final verification**

```bash
cd backend
python manage.py check
python manage.py showmigrations
python manage.py runserver
```

Expected: All checks pass, all migrations applied, server starts without errors. Visit `http://localhost:8000/api/docs/` to verify all endpoints are documented.

- [ ] **Step 5: Commit**

```bash
git add backend/config/storage_backends.py backend/config/settings.py backend/.gitignore
git commit -m "feat: add S3 storage backends, final settings, and gitignore"
```

---

## API Endpoint Summary

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/api/auth/otp/request/` | POST | None | Request OTP |
| `/api/auth/otp/verify/` | POST | None | Verify OTP, get tokens |
| `/api/auth/vendor/register/` | POST | None | Register vendor account |
| `/api/auth/vendor/login/` | POST | None | Vendor login |
| `/api/auth/logout/` | POST | Any | Blacklist refresh token |
| `/api/auth/me/` | GET | User | Get current user |
| `/api/cities/` | GET/POST | Public/Admin | List/create cities |
| `/api/categories/` | GET/POST | Public/Admin | List/create categories |
| `/api/subcategories/` | GET/POST | Public/Admin | List/create subcategories |
| `/api/venues/` | GET | Public | List published venues |
| `/api/venues/{slug}/` | GET | Public | Venue detail (contact hidden unless logged in) |
| `/api/venues/featured/` | GET | Public | Featured venues |
| `/api/vendor/venues/` | GET/POST | Vendor | Vendor's own venues |
| `/api/admin/venues/` | GET/POST/PUT/DELETE | Admin | All venues CRUD |
| `/api/admin/venues/{id}/approve/` | POST | Admin | Approve venue |
| `/api/admin/venues/{id}/reject/` | POST | Admin | Reject venue |
| `/api/vendors/` | GET | Public | List published vendors |
| `/api/vendors/{slug}/` | GET | Public | Vendor detail |
| `/api/vendors/featured/` | GET | Public | Featured vendors |
| `/api/vendor/listings/` | GET/POST | Vendor | Vendor's own listings |
| `/api/admin/vendors/` | GET/POST/PUT/DELETE | Admin | All vendor listings CRUD |
| `/api/admin/vendors/{id}/approve/` | POST | Admin | Approve vendor listing |
| `/api/admin/vendors/{id}/reject/` | POST | Admin | Reject vendor listing |
| `/api/leads/` | POST | User | Create lead |
| `/api/vendor/leads/` | GET | Vendor | Vendor's received leads |
| `/api/admin/leads/` | GET/PUT | Admin | All leads + status updates |
| `/api/banners/` | GET | Public | Active banners |
| `/api/admin/banners/` | GET/POST/PUT/DELETE | Admin | Banner CRUD |
| `/api/users/` | GET | Admin | List users |
| `/api/admin/vendor-accounts/` | GET | Admin | List vendor accounts |
| `/api/admin/vendor-accounts/{id}/approve/` | POST | Admin | Approve vendor account |
| `/api/admin/vendor-accounts/{id}/reject/` | POST | Admin | Reject vendor account |
| `/api/admin/dashboard/stats/` | GET | Admin | Dashboard metrics |
| `/api/docs/` | GET | None | Swagger UI |
