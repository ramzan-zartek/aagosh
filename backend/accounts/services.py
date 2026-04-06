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
    return True


def verify_otp(phone, otp, name=''):
    """Verify OTP and return or create user with tokens."""
    if otp != FIXED_OTP:
        return None

    user, created = CustomUser.objects.get_or_create(
        phone=phone,
        defaults={'role': CustomUser.Role.USER, 'name': name}
    )
    if not created and name and not user.name:
        user.name = name
        user.save(update_fields=['name', 'updated_at'])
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


def login_admin(email, password):
    """Authenticate admin and return tokens."""
    user = authenticate(email=email, password=password)
    if user is None:
        return None
    if user.role != CustomUser.Role.ADMIN:
        return None
    tokens = get_tokens_for_user(user)
    return {'user': user, 'tokens': tokens}
