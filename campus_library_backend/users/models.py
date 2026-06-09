from django.contrib.auth.models import (
    AbstractBaseUser,
    BaseUserManager,
    PermissionsMixin,
)
from django.db import models


class UserManager(BaseUserManager):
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

    ROLE_CHOICES = [
        ('reader',    'Reader'),
        ('librarian', 'Librarian'),
        ('admin',     'Central Admin'),
    ]

    email       = models.EmailField(unique=True)
    name        = models.CharField(max_length=150)
    role        = models.CharField(
        max_length=20, choices=ROLE_CHOICES, default='reader'
    )
    department  = models.CharField(max_length=100, blank=True, default='')
    roll_number = models.CharField(max_length=50,  blank=True, default='')
    session     = models.CharField(max_length=20,  blank=True, default='')
    is_active   = models.BooleanField(default=True)
    is_staff    = models.BooleanField(default=False)

    # Librarian এর account approved কিনা
    # False মানে pending — admin approve করেনি এখনো
    is_approved = models.BooleanField(default=True)
    # Reader এর জন্য always True
    # Librarian register করলে False হবে — admin approve করলে True

    date_joined = models.DateTimeField(auto_now_add=True)

    objects = UserManager()

    USERNAME_FIELD  = 'email'
    REQUIRED_FIELDS = ['name']

    class Meta:
        db_table = 'users'

    def __str__(self):
        return f'{self.name} ({self.email})'


class LibrarianRequest(models.Model):
    """
    Librarian register করলে এই table এ request আসে।
    Admin approve করলে librarian access পাবে।
    """

    STATUS_CHOICES = [
        ('pending',  'Pending'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
    ]

    user        = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='librarian_request'
    )
    department  = models.CharField(max_length=100)
    note        = models.TextField(
        blank=True,
        help_text='Why do you want to be a librarian?'
    )
    status      = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending'
    )
    reviewed_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='reviewed_librarian_requests'
    )
    reject_reason = models.TextField(blank=True)
    created_at  = models.DateTimeField(auto_now_add=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'librarian_requests'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.user.name} → {self.status}'
    
class LibrarianRequest(models.Model):
    """Librarian signup request"""

    STATUS_CHOICES = [
        ('pending',  'Pending'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
    ]

    user              = models.OneToOneField(
        User, on_delete=models.CASCADE,
        related_name='librarian_request'
    )
    department        = models.CharField(max_length=100)
    # Librarian signup এ যে library select করেছে
    requested_library = models.ForeignKey(
        'library.Library',
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='pending_requests',
    )
    status            = models.CharField(
        max_length=20, choices=STATUS_CHOICES, default='pending'
    )
    reviewed_by       = models.ForeignKey(
        User, on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='reviewed_librarian_requests'
    )
    reject_reason     = models.TextField(blank=True)
    created_at        = models.DateTimeField(auto_now_add=True)
    reviewed_at       = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'librarian_requests'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.user.name} → {self.status}'