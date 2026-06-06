from django.db    import models
from django.conf  import settings


class Library(models.Model):
    """Campus এর আলাদা আলাদা library"""

    TYPE_CHOICES = [
        ('central',  'Central Library'),
        ('seminar',  'Seminar Library'),
    ]

    name        = models.CharField(max_length=100)
    department  = models.CharField(max_length=100)
    location    = models.CharField(max_length=200, blank=True)
    type        = models.CharField(
        max_length=20,
        choices=TYPE_CHOICES,
        default='seminar'
    )
    # এই library র librarian কে assign করা আছে
    librarian   = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='managed_libraries',
    )
    created_at  = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table            = 'libraries'
        verbose_name_plural = 'Libraries'

    def __str__(self):
        return f'{self.name} ({self.department})'


class Item(models.Model):
    """Book অথবা Research Paper"""

    TYPE_CHOICES = [
        ('book',  'Book'),
        ('paper', 'Research Paper'),
    ]

    library          = models.ForeignKey(
        Library,
        on_delete=models.CASCADE,
        related_name='items'
    )
    added_by         = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True
    )
    type             = models.CharField(max_length=10, choices=TYPE_CHOICES)
    title            = models.CharField(max_length=255)
    author           = models.CharField(max_length=200)
    tag              = models.CharField(max_length=100, blank=True)
    description      = models.TextField(blank=True)
    cover_image      = models.ImageField(
        upload_to='covers/',
        null=True,
        blank=True
    )
    shelf            = models.CharField(max_length=50, blank=True)
    total_copies     = models.PositiveIntegerField(default=1)
    available_copies = models.PositiveIntegerField(default=1)
    created_at       = models.DateTimeField(auto_now_add=True)
    updated_at       = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'items'

    def __str__(self):
        return f'{self.title} — {self.library.name}'

    @property
    def library_name(self):
        return self.library.name

    @property
    def library_department(self):
        return self.library.department