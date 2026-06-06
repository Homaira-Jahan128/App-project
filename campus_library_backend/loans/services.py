from datetime import date, timedelta
from .models  import Loan, LoanRequest
from library.models import Item


def get_student_loans(user):
    """Student এর active loans আনো, overdue update করো"""

    # Overdue automatic update
    Loan.objects.filter(
        user=user,
        status='Active',
        due_date__lt=date.today()
    ).update(status='Overdue')

    return Loan.objects.filter(
        user=user
    ).exclude(
        status='Returned'
    ).select_related('item', 'item__library').order_by('-created_at')


def create_loan_request(user, book_id: int, duration_days: int, library_id: int = None):
    """
    Student এর book request।
    library_id দিলে সেই specific library র copy request হবে।
    """
    # library_id দিলে সেই library র copy খোঁজো
    if library_id:
        try:
            item = Item.objects.select_related(
                'library', 'library__librarian'
            ).get(pk=book_id, library_id=library_id)
        except Item.DoesNotExist:
            return None, 'Book not found in selected library.'
    else:
        try:
            item = Item.objects.select_related(
                'library', 'library__librarian'
            ).get(pk=book_id)
        except Item.DoesNotExist:
            return None, 'Book not found.'

    # Available copies check
    if item.available_copies < 1:
        return None, 'No copies available in this library.'

    # Duplicate pending request check
    already_pending = LoanRequest.objects.filter(
        user=user,
        item=item,
        status='pending'
    ).exists()

    if already_pending:
        return None, 'You already have a pending request for this book in this library.'

    loan_request = LoanRequest.objects.create(
        user=user,
        item=item,
        duration_days=duration_days,
    )
    return loan_request, None


def get_pending_requests():
    """সব pending requests আনো — librarian এর জন্য"""
    return LoanRequest.objects.filter(
        status='pending'
    ).select_related('user', 'item').order_by('-requested_at')


def approve_loan_request(request_id: int, librarian):
    """
    Request approve করো, loan বানাও।
    Return: (loan, error_message)
    """
    from django.utils import timezone

    try:
        loan_req = LoanRequest.objects.select_related(
            'user', 'item'
        ).get(pk=request_id, status='pending')
    except LoanRequest.DoesNotExist:
        return None, 'Request not found.'

    if loan_req.item.available_copies < 1:
        return None, 'No copies available.'

    # Approve করো
    loan_req.status      = 'approved'
    loan_req.librarian   = librarian
    loan_req.reviewed_at = timezone.now()
    loan_req.save()

    # Loan বানাও
    due_date = date.today() + timedelta(days=loan_req.duration_days)
    loan = Loan.objects.create(
        request=loan_req,
        user=loan_req.user,
        item=loan_req.item,
        librarian=librarian,
        due_date=due_date,
    )

    # Copies কমাও
    loan_req.item.available_copies -= 1
    loan_req.item.save()

    return loan, None


def reject_loan_request(request_id: int, librarian, reason: str):
    """
    Request reject করো।
    Return: (request, error_message)
    """
    from django.utils import timezone

    try:
        loan_req = LoanRequest.objects.select_related(
            'user', 'item'
        ).get(pk=request_id, status='pending')
    except LoanRequest.DoesNotExist:
        return None, 'Request not found.'

    loan_req.status        = 'rejected'
    loan_req.reject_reason = reason
    loan_req.librarian     = librarian
    loan_req.reviewed_at   = timezone.now()
    loan_req.save()

    return loan_req, None


def process_return(loan_id: int, librarian):
    """
    Book return process করো।
    Return: (loan, error_message)
    """
    try:
        loan = Loan.objects.select_related(
            'user', 'item'
        ).get(pk=loan_id)
    except Loan.DoesNotExist:
        return None, 'Loan not found.'

    loan.status      = 'Returned'
    loan.return_date = date.today()
    loan.save()

    # Copies বাড়াও
    loan.item.available_copies += 1
    loan.item.save()

    return loan, None


def get_all_loans():
    """সব active/overdue loans — librarian dashboard এর জন্য"""

    # Overdue update
    Loan.objects.filter(
        status='Active',
        due_date__lt=date.today()
    ).update(status='Overdue')

    return Loan.objects.exclude(
        status='Returned'
    ).select_related(
        'user', 'item', 'item__library'
    ).order_by('-created_at')



from datetime   import date, timedelta
from decimal    import Decimal
from .models    import Loan, LoanRequest
from library.models import Item


def get_student_loans(user):
    """Student এর active loans আনো, overdue ও fine update করো"""

    # Overdue automatic update
    Loan.objects.filter(
        user=user,
        status='Active',
        due_date__lt=date.today()
    ).update(status='Overdue')

    loans = Loan.objects.filter(
        user=user
    ).exclude(
        status='Returned'
    ).select_related('item', 'item__library').order_by('-created_at')

    # Fine update করো
    for loan in loans:
        _update_fine(loan)

    return loans


def _update_fine(loan: Loan):
    """Fine calculate করে save করো"""
    new_fine = loan.calculated_fine
    if loan.fine_amount != new_fine:
        loan.fine_amount = new_fine
        loan.save(update_fields=['fine_amount'])


def create_loan_request(user, book_id: int, duration_days: int,
                        library_id: int = None):
    """Student এর book request"""

    if library_id:
        try:
            item = Item.objects.select_related(
                'library', 'library__librarian'
            ).get(pk=book_id, library_id=library_id)
        except Item.DoesNotExist:
            return None, 'Book not found in selected library.'
    else:
        try:
            item = Item.objects.select_related(
                'library', 'library__librarian'
            ).get(pk=book_id)
        except Item.DoesNotExist:
            return None, 'Book not found.'

    if item.available_copies < 1:
        return None, 'No copies available in this library.'

    already_pending = LoanRequest.objects.filter(
        user=user,
        item=item,
        status='pending'
    ).exists()

    if already_pending:
        return None, 'You already have a pending request for this book.'

    loan_request = LoanRequest.objects.create(
        user=user,
        item=item,
        duration_days=duration_days,
    )
    return loan_request, None


def get_pending_requests():
    """সব pending requests"""
    return LoanRequest.objects.filter(
        status='pending'
    ).select_related('user', 'item').order_by('-requested_at')


def get_pending_requests_for_librarian(librarian):
    """
    এই librarian এর library র pending requests।
    শুধু নিজের library র requests দেখবে।
    """
    managed_library_ids = librarian.managed_libraries.values_list(
        'id', flat=True
    )
    return LoanRequest.objects.filter(
        status='pending',
        item__library_id__in=managed_library_ids,
    ).select_related('user', 'item', 'item__library').order_by('-requested_at')


def approve_loan_request(request_id: int, librarian):
    """Request approve করো, loan বানাও"""
    from django.utils import timezone

    try:
        loan_req = LoanRequest.objects.select_related(
            'user', 'item'
        ).get(pk=request_id, status='pending')
    except LoanRequest.DoesNotExist:
        return None, 'Request not found.'

    # Permission check — শুধু এই library র librarian approve করতে পারবে
    if loan_req.item.library.librarian != librarian:
        return None, 'You can only approve requests for your library.'

    if loan_req.item.available_copies < 1:
        return None, 'No copies available.'

    loan_req.status      = 'approved'
    loan_req.librarian   = librarian
    loan_req.reviewed_at = timezone.now()
    loan_req.save()

    due_date = date.today() + timedelta(days=loan_req.duration_days)
    loan = Loan.objects.create(
        request=loan_req,
        user=loan_req.user,
        item=loan_req.item,
        librarian=librarian,
        due_date=due_date,
    )

    loan_req.item.available_copies -= 1
    loan_req.item.save()

    return loan, None


def reject_loan_request(request_id: int, librarian, reason: str):
    """Request reject করো"""
    from django.utils import timezone

    try:
        loan_req = LoanRequest.objects.select_related(
            'user', 'item'
        ).get(pk=request_id, status='pending')
    except LoanRequest.DoesNotExist:
        return None, 'Request not found.'

    # Permission check
    if loan_req.item.library.librarian != librarian:
        return None, 'You can only reject requests for your library.'

    loan_req.status        = 'rejected'
    loan_req.reject_reason = reason
    loan_req.librarian     = librarian
    loan_req.reviewed_at   = timezone.now()
    loan_req.save()

    return loan_req, None


def process_return(loan_id: int, librarian):
    """Book return process করো, fine calculate করো"""

    try:
        loan = Loan.objects.select_related('user', 'item').get(pk=loan_id)
    except Loan.DoesNotExist:
        return None, 'Loan not found.'

    # Fine final calculate করো
    final_fine = loan.calculated_fine

    loan.status      = 'Returned'
    loan.return_date = date.today()
    loan.fine_amount = final_fine
    loan.save()

    loan.item.available_copies += 1
    loan.item.save()

    return loan, None


def get_all_loans():
    """সব active/overdue loans"""

    # Overdue update
    Loan.objects.filter(
        status='Active',
        due_date__lt=date.today()
    ).update(status='Overdue')

    loans = Loan.objects.exclude(
        status='Returned'
    ).select_related(
        'user', 'item', 'item__library'
    ).order_by('-created_at')

    # Fine update করো
    for loan in loans:
        _update_fine(loan)

    return loans


def send_due_reminders():
    """
    Due date ২ দিন বাকি আছে এমন loans খোঁজো।
    Notification পাঠাও।
    Management command থেকে call করা হবে।
    """
    from notifications.services import send_notification

    tomorrow  = date.today() + timedelta(days=1)
    day_after = date.today() + timedelta(days=2)

    # ১-২ দিনের মধ্যে due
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
                f'"{loan.item.title}" is due in {days_left} day'
                f'{"s" if days_left > 1 else ""}. '
                f'Due date: {loan.due_date}. Please return on time.'
            ),
            ref_id=loan.id,
            ref_type='loan',
        )
        count += 1

    return count