from django.db   import models
from django.conf import settings


class LoanRequest(models.Model):
    """Student এর book request"""

    STATUS_CHOICES = [
        ('pending',  'Pending'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
    ]

    user          = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='requests'
    )
    item          = models.ForeignKey(
        'library.Item',
        on_delete=models.CASCADE
    )
    # যে librarian approve/reject করবে
    librarian     = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='reviewed_requests'
    )
    duration_days = models.PositiveIntegerField(default=14)
    status        = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending'
    )
    reject_reason = models.TextField(blank=True)
    requested_at  = models.DateTimeField(auto_now_add=True)
    reviewed_at   = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'loan_requests'
        ordering = ['-requested_at']

    def __str__(self):
        return f'{self.user.name} → {self.item.title} ({self.status})'

    @property
    def assigned_librarian(self):
        """এই request এর জন্য কোন librarian দায়িত্বপ্রাপ্ত"""
        return self.item.library.librarian


class Loan(models.Model):
    """Approved request থেকে actual loan"""

    STATUS_CHOICES = [
        ('Active',   'Active'),
        ('Overdue',  'Overdue'),
        ('Returned', 'Returned'),
    ]

    request     = models.OneToOneField(LoanRequest, on_delete=models.CASCADE)
    user        = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='loans')
    item        = models.ForeignKey('library.Item', on_delete=models.CASCADE)
    librarian   = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='issued_loans')
    borrow_date = models.DateField(auto_now_add=True)
    due_date    = models.DateField()
    return_date = models.DateField(null=True, blank=True)
    status      = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Active')
    created_at  = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'loans'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.user.name} — {self.item.title}'
    
from django.db   import models
from django.conf import settings
from decimal     import Decimal


class LoanRequest(models.Model):
    """Student এর book request"""

    STATUS_CHOICES = [
        ('pending',  'Pending'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
    ]

    user          = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='requests'
    )
    item          = models.ForeignKey(
        'library.Item',
        on_delete=models.CASCADE
    )
    librarian     = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='reviewed_requests'
    )
    duration_days = models.PositiveIntegerField(default=14)
    status        = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending'
    )
    reject_reason = models.TextField(blank=True)
    requested_at  = models.DateTimeField(auto_now_add=True)
    reviewed_at   = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'loan_requests'
        ordering = ['-requested_at']

    def __str__(self):
        return f'{self.user.name} → {self.item.title} ({self.status})'

    @property
    def assigned_librarian(self):
        return self.item.library.librarian


class Loan(models.Model):
    """Approved request থেকে actual loan"""

    STATUS_CHOICES = [
        ('Active',   'Active'),
        ('Overdue',  'Overdue'),
        ('Returned', 'Returned'),
    ]

    # Fine rate — প্রতিদিন কত টাকা
    FINE_PER_DAY = Decimal('5.00')  # ৫ টাকা প্রতিদিন

    request     = models.OneToOneField(LoanRequest, on_delete=models.CASCADE)
    user        = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='loans'
    )
    item        = models.ForeignKey('library.Item', on_delete=models.CASCADE)
    librarian   = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='issued_loans'
    )
    borrow_date = models.DateField(auto_now_add=True)
    due_date    = models.DateField()
    return_date = models.DateField(null=True, blank=True)
    status      = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='Active'
    )
    # Fine related fields
    fine_amount = models.DecimalField(
        max_digits=8,
        decimal_places=2,
        default=Decimal('0.00')
    )
    fine_paid   = models.BooleanField(default=False)
    created_at  = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'loans'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.user.name} — {self.item.title}'

    @property
    def days_overdue(self) -> int:
        """কতদিন overdue"""
        from datetime import date
        if self.status == 'Returned' and self.return_date:
            # Return করার সময় কতদিন overdue ছিল
            delta = self.return_date - self.due_date
        else:
            delta = date.today() - self.due_date

        return max(0, delta.days)

    @property
    def calculated_fine(self) -> Decimal:
        """Fine calculate করো"""
        if self.days_overdue == 0:
            return Decimal('0.00')
        return Decimal(str(self.days_overdue)) * self.FINE_PER_DAY