from django.contrib.auth.models import (
    AbstractBaseUser,
    BaseUserManager,
    PermissionsMixin,
)
from django.db import models


class UserManager(BaseUserManager):
    """Custom manager — email দিয়ে user বানাবো"""

    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('Email is required.')
        email = self.normalize_email(email)
        user  = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff',     True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('role',         'admin')
        return self.create_user(email, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    """Custom User model — একটাই class থাকবে"""

    ROLE_CHOICES = [
        ('reader',    'Reader'),
        ('librarian', 'Librarian'),
        ('admin',     'Central Admin'),
    ]

    email       = models.EmailField(unique=True)
    name        = models.CharField(max_length=150)
    role        = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        default='reader'
    )
    department  = models.CharField(max_length=100, blank=True, default='')
    roll_number = models.CharField(max_length=50,  blank=True, default='')
    session     = models.CharField(max_length=20,  blank=True, default='')
    is_active   = models.BooleanField(default=True)
    is_staff    = models.BooleanField(default=False)
    date_joined = models.DateTimeField(auto_now_add=True)

    objects = UserManager()

    USERNAME_FIELD  = 'email'
    REQUIRED_FIELDS = ['name']

    class Meta:
        db_table = 'users'

    def __str__(self):
        return f'{self.name} ({self.email})'