from .models import Notification, PushToken
import urllib.request
import json


def send_notification(user, notif_type: str, title: str,
                      message: str, ref_id=None, ref_type=''):
    """
    In-app notification তৈরি করো।
    Push notification ও পাঠাও।
    """
    # DB তে save করো
    try:
        Notification.objects.create(
            user=user,
            type=notif_type,
            title=title,
            message=message,
            ref_id=ref_id,
            ref_type=ref_type,
        )
    except Exception as e:
        print(f'Notification DB error: {e}')

    # Push notification পাঠাও
    _send_push_notification(user, title, message)


def _send_push_notification(user, title: str, message: str):
    """Expo push notification পাঠাও"""
    tokens = PushToken.objects.filter(user=user).values_list('token', flat=True)

    if not tokens:
        return  # Token নেই, push পাঠাবো না

    # Expo push API তে request পাঠাও
    messages = [
        {
            'to':    token,
            'title': title,
            'body':  message,
            'sound': 'default',
            'data':  {'type': 'library_notification'},
        }
        for token in tokens
    ]

    try:
        data    = json.dumps(messages).encode('utf-8')
        req     = urllib.request.Request(
            'https://exp.host/--/api/v2/push/send',
            data=data,
            headers={
                'Content-Type':  'application/json',
                'Accept':        'application/json',
                'Accept-Encoding': 'gzip, deflate',
            },
            method='POST',
        )
        with urllib.request.urlopen(req, timeout=5) as response:
            result = json.loads(response.read())
            print(f'Push sent: {result}')
    except Exception as e:
        print(f'Push notification error: {e}')
        # Push fail হলেও in-app notification থাকবে


def save_push_token(user, token: str):
    """User এর push token save/update করো"""
    PushToken.objects.update_or_create(
        user=user,
        token=token,
        defaults={'token': token},
    )


def get_user_notifications(user, limit=30):
    return Notification.objects.filter(
        user=user
    ).order_by('-created_at')[:limit]


def mark_notification_read(notification_id: int, user):
    try:
        notif = Notification.objects.get(pk=notification_id, user=user)
        notif.is_read = True
        notif.save()
        return True, None
    except Notification.DoesNotExist:
        return False, 'Notification not found.'


def mark_all_notifications_read(user):
    Notification.objects.filter(
        user=user,
        is_read=False
    ).update(is_read=True)


def send_due_reminders():
    """Due date এর ২ দিন আগে reminder পাঠাও"""
    from datetime import date, timedelta
    from loans.models import Loan

    tomorrow  = date.today() + timedelta(days=1)
    day_after = date.today() + timedelta(days=2)

    upcoming = Loan.objects.filter(
        status='Active',
        due_date__in=[tomorrow, day_after],
    ).select_related('user', 'item')

    count = 0
    for loan in upcoming:
        days_left = (loan.due_date - date.today()).days
        send_notification(
            user=loan.user,
            notif_type='due_reminder',
            title='📚 Book Due Soon!',
            message=(
                f'"{loan.item.title}" is due in {days_left} '
                f'day{"s" if days_left > 1 else ""}. '
                f'Please return on time.'
            ),
            ref_id=loan.id,
            ref_type='loan',
        )
        count += 1

    return count