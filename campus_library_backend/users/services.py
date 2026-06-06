from django.contrib.auth import get_user_model
from rest_framework_simplejwt.tokens import RefreshToken

User = get_user_model()


def get_tokens_for_user(user):
    """User এর জন্য JWT token বানাও"""
    refresh = RefreshToken.for_user(user)
    return {
        'token':         str(refresh.access_token),
        'refreshToken':  str(refresh),
    }


def authenticate_user(email: str, password: str):
    """
    Email + password দিয়ে user authenticate করো।
    Return: (user, error_message)
    """
    try:
        user = User.objects.get(email__iexact=email)
    except User.DoesNotExist:
        return None, 'Invalid email or password.'

    if not user.check_password(password):
        return None, 'Invalid email or password.'

    if not user.is_active:
        return None, 'Account is deactivated.'

    return user, None


def create_user(validated_data: dict):
    """
    নতুন user বানাও।
    Return: (user, error_message)
    """
    email = validated_data.get('email', '').lower()

    if User.objects.filter(email__iexact=email).exists():
        return None, 'An account with this email already exists.'

    roll_number = validated_data.pop('rollNumber', '')
    password    = validated_data.pop('password')

    user = User(roll_number=roll_number, **validated_data)
    user.set_password(password)
    user.save()

    return user, None