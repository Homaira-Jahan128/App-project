from django.core.management.base import BaseCommand
from loans import services as loan_service


class Command(BaseCommand):
    help = 'Send due-date reminders and overdue alerts to students'

    def handle(self, *args, **options):
        # ১. Due date reminder (১-২ দিন বাকি)
        due_count = loan_service.send_due_reminders()
        self.stdout.write(
            self.style.SUCCESS(f'✓ Due reminders sent: {due_count}')
        )

        # ২. Overdue alert (আজকে overdue হয়েছে)
        overdue_count = loan_service.send_overdue_notifications()
        self.stdout.write(
            self.style.SUCCESS(f'✓ Overdue alerts sent: {overdue_count}')
        )