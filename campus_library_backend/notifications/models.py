from django.db   import models
from django.conf import settings


class Notification(models.Model):
    """User এর সব notification"""

    TYPE_CHOICES = [
        ('new_book',          'New Book Added'),
        ('due_reminder',      'Due Date Reminder'),
        ('request_approved',  'Request Approved'),
        ('request_rejected',  'Request Rejected'),
        ('overdue_alert',     'Overdue Alert'),
    ]

    user       = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='notifications'
    )
    type       = models.CharField(max_length=30, choices=TYPE_CHOICES)
    title      = models.CharField(max_length=200)
    message    = models.TextField()
    is_read    = models.BooleanField(default=False)
    ref_id     = models.IntegerField(null=True, blank=True)
    ref_type   = models.CharField(max_length=50, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'notifications'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.user.name} — {self.title}'


class PushToken(models.Model):
    """User এর Expo push token — push notification পাঠাতে লাগে"""

    user       = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='push_tokens'
    )
    token      = models.CharField(max_length=200)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'push_tokens'
        # একজন user এর একটাই token থাকবে
        unique_together = ['user', 'token']

    def __str__(self):
        return f'{self.user.name} — {self.token[:30]}...'