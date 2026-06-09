from django.db    import models
from django.conf  import settings


class Library(models.Model):
    """Campus library — Central + Seminar"""

    TYPE_CHOICES = [
        ('central',  'Central Library'),
        ('seminar',  'Seminar Library'),
    ]

    name       = models.CharField(max_length=200)
    department = models.CharField(max_length=200)
    location   = models.CharField(max_length=300, blank=True)
    type       = models.CharField(
        max_length=20, choices=TYPE_CHOICES, default='seminar'
    )
    # একটা library তে multiple librarian থাকতে পারে
    # ManyToMany ব্যবহার করবো
    librarians = models.ManyToManyField(
        settings.AUTH_USER_MODEL,
        related_name='managed_libraries',
        blank=True,
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table            = 'libraries'
        verbose_name_plural = 'Libraries'
        ordering            = ['type', 'department']

    def __str__(self):
        return f'{self.name}'

    @property
    def primary_librarian(self):
        """প্রথম librarian — backward compat এর জন্য"""
        return self.librarians.first()

    @property
    def librarian(self):
        """Backward compat"""
        return self.librarians.first()


class Item(models.Model):
    """Book অথবা Research Paper"""

    TYPE_CHOICES = [
        ('book',  'Book'),
        ('paper', 'Research Paper'),
    ]

    library          = models.ForeignKey(
        Library, on_delete=models.CASCADE, related_name='items'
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
    shelf            = models.CharField(max_length=50, blank=True)
    total_copies     = models.PositiveIntegerField(default=1)
    available_copies = models.PositiveIntegerField(default=1)
    created_at       = models.DateTimeField(auto_now_add=True)
    updated_at       = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'items'

    def __str__(self):
        return f'{self.title} — {self.library.name}'