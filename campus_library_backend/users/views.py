from rest_framework              import status
from rest_framework.decorators   import api_view, permission_classes
from rest_framework.permissions  import IsAuthenticated
from rest_framework.response     import Response
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth         import get_user_model
from .serializers                import (
    UserSerializer,
    RegisterSerializer,
    LoginSerializer,
)

User = get_user_model()


def get_tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    return {
        'token':        str(refresh.access_token),
        'refreshToken': str(refresh),
    }


# ── Login ─────────────────────────────────────────────────
# ── Login এ approval check ─────────────────────────────────
@api_view(['POST'])
@permission_classes([])
def login_view(request):
    """POST /api/auth/login/"""

    serializer = LoginSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(
            {'success': False, 'message': 'Invalid data.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    email    = serializer.validated_data['email']
    password = serializer.validated_data['password']

    try:
        user = User.objects.get(email__iexact=email)
    except User.DoesNotExist:
        return Response(
            {'success': False, 'message': 'Invalid email or password.'},
            status=status.HTTP_401_UNAUTHORIZED
        )

    if not user.check_password(password):
        return Response(
            {'success': False, 'message': 'Invalid email or password.'},
            status=status.HTTP_401_UNAUTHORIZED
        )

    # Librarian approved হয়নি? Login করতে পারবে না
    if user.role == 'librarian' and not user.is_approved:
        return Response(
            {
                'success': False,
                'message': 'Your librarian account is pending admin approval. '
                           'Please wait for approval.',
            },
            status=status.HTTP_403_FORBIDDEN
        )

    tokens = get_tokens_for_user(user)
    return Response({
        'success': True,
        'data': {
            'user':  UserSerializer(user).data,
            'token': tokens['token'],
        }
    })


# ── Admin: Librarian requests list ────────────────────────
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_librarian_requests_view(request):
    """GET /api/auth/admin/librarian-requests/"""

    if not is_admin(request.user):
        return Response(
            {'success': False, 'message': 'Admin only.'},
            status=status.HTTP_403_FORBIDDEN
        )

    from .models import LibrarianRequest
    from .serializers import LibrarianRequestSerializer

    status_filter = request.query_params.get('status', 'pending')
    requests = LibrarianRequest.objects.filter(
        status=status_filter
    ).select_related('user')

    serializer = LibrarianRequestSerializer(requests, many=True)
    return Response({'success': True, 'data': serializer.data})


# ── Admin: Librarian request approve ──────────────────────
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def admin_approve_librarian_view(request, pk):
    if not is_admin(request.user):
        return Response({'success': False, 'message': 'Admin only.'}, status=403)

    from .models import LibrarianRequest
    from django.utils import timezone
    from library.models import Library

    try:
        lib_req = LibrarianRequest.objects.select_related(
            'user', 'requested_library'
        ).get(pk=pk)
    except LibrarianRequest.DoesNotExist:
        return Response({'success': False, 'message': 'Not found.'}, status=404)

    # Admin override library দিতে পারবে
    override_library_id = request.data.get('libraryId')

    # User approve করো
    lib_req.user.is_approved = True
    lib_req.user.save()

    lib_req.status      = 'approved'
    lib_req.reviewed_by = request.user
    lib_req.reviewed_at = timezone.now()
    lib_req.save()

    # কোন library তে add করবো?
    target_library = None

    if override_library_id:
        # Admin manually override করলে
        try:
            target_library = Library.objects.get(pk=override_library_id)
        except Library.DoesNotExist:
            pass

    if not target_library and lib_req.requested_library:
        # Librarian যেটা signup এ select করেছিল
        target_library = lib_req.requested_library

    if not target_library:
        # Department দিয়ে auto-match
        dept = lib_req.user.department
        target_library = Library.objects.filter(
            department__icontains=dept,
            type='seminar'
        ).first()

    # Library তে librarian add করো (ManyToMany)
    if target_library:
        target_library.librarians.add(lib_req.user)
        target_library.save()

    # Notification
    try:
        from notifications.services import send_notification
        lib_name = target_library.name if target_library else 'your library'
        send_notification(
            user=lib_req.user,
            notif_type='request_approved',
            title='Account Approved! 🎉',
            message=f'Your librarian account has been approved. You are assigned to {lib_name}.',
        )
    except Exception:
        pass

    return Response({'success': True, 'data': None})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def admin_reject_librarian_view(request, pk):
    """POST /api/auth/admin/librarian-requests/{id}/reject/"""

    if not is_admin(request.user):
        return Response(
            {'success': False, 'message': 'Admin only.'},
            status=status.HTTP_403_FORBIDDEN
        )

    from .models import LibrarianRequest
    from django.utils import timezone

    try:
        lib_req = LibrarianRequest.objects.select_related(
            'user'
        ).get(pk=pk)
    except LibrarianRequest.DoesNotExist:
        return Response(
            {'success': False, 'message': 'Request not found.'},
            status=status.HTTP_404_NOT_FOUND
        )

    # Reason optional — দিলেও না দিলেও চলবে
    reason = request.data.get('reason', '')

    lib_req.status        = 'rejected'
    lib_req.reject_reason = reason
    lib_req.reviewed_by   = request.user
    lib_req.reviewed_at   = timezone.now()
    lib_req.save()

    try:
        from notifications.services import send_notification
        send_notification(
            user=lib_req.user,
            notif_type='request_rejected',
            title='Account Request Rejected',
            message='Your librarian account request was rejected by admin.',
        )
    except Exception:
        pass

    return Response({'success': True, 'data': None})


# ── Admin: Librarian request reject ───────────────────────
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def admin_reject_librarian_view(request, pk):
    """POST /api/auth/admin/librarian-requests/{id}/reject/"""

    if not is_admin(request.user):
        return Response(
            {'success': False, 'message': 'Admin only.'},
            status=status.HTTP_403_FORBIDDEN
        )

    from .models import LibrarianRequest
    from django.utils import timezone

    try:
        lib_req = LibrarianRequest.objects.select_related(
            'user'
        ).get(pk=pk, status='pending')
    except LibrarianRequest.DoesNotExist:
        return Response(
            {'success': False, 'message': 'Request not found.'},
            status=status.HTTP_404_NOT_FOUND
        )

    reason = request.data.get('reason', 'Not specified.')

    lib_req.status        = 'rejected'
    lib_req.reject_reason = reason
    lib_req.reviewed_by   = request.user
    lib_req.reviewed_at   = timezone.now()
    lib_req.save()

    # Notification পাঠাও
    from notifications.services import send_notification
    send_notification(
        user=lib_req.user,
        notif_type='request_rejected',
        title='Account Request Rejected',
        message=f'Your librarian account request was rejected. Reason: {reason}',
    )

    return Response({'success': True, 'data': None})

# ── Register ──────────────────────────────────────────────
@api_view(['POST'])
@permission_classes([])
def register_view(request):
    """POST /api/auth/register/"""

    serializer = RegisterSerializer(data=request.data)
    if not serializer.is_valid():
        first_error = next(iter(serializer.errors.values()))
        error_msg   = first_error[0] if first_error else 'Validation failed.'
        return Response(
            {'success': False, 'message': str(error_msg)},
            status=status.HTTP_400_BAD_REQUEST
        )

    serializer.save()
    return Response(
        {'success': True, 'data': None, 'message': 'Account created successfully.'},
        status=status.HTTP_201_CREATED
    )


# ── Current user ──────────────────────────────────────────
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def me_view(request):
    """GET /api/auth/me/"""
    return Response({
        'success': True,
        'data':    UserSerializer(request.user).data,
    })


# ── Logout ────────────────────────────────────────────────
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):
    """POST /api/auth/logout/"""
    try:
        token = RefreshToken(request.data.get('refresh_token', ''))
        token.blacklist()
    except Exception:
        pass
    return Response({'success': True, 'data': None})


# ════════════════════════════════════════════════════════
# ADMIN ENDPOINTS
# ════════════════════════════════════════════════════════

def is_admin(user):
    """Admin কিনা check করো"""
    return user.role == 'admin' or user.is_superuser


# ── Admin: সব users list ──────────────────────────────────
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_users_view(request):
    """GET /api/auth/admin/users/"""

    if not is_admin(request.user):
        return Response(
            {'success': False, 'message': 'Admin only.'},
            status=status.HTTP_403_FORBIDDEN
        )

    role   = request.query_params.get('role')
    search = request.query_params.get('search', '').strip()

    users = User.objects.all()

    if role:
        users = users.filter(role=role)

    if search:
        users = users.filter(name__icontains=search) | \
                users.filter(email__icontains=search)

    users = users.order_by('-date_joined')

    return Response({
        'success': True,
        'data':    UserSerializer(users, many=True).data,
    })


# ── Admin: User activate/deactivate ───────────────────────
@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def admin_user_toggle_view(request, pk):
    """PATCH /api/auth/admin/users/{id}/toggle/"""

    if not is_admin(request.user):
        return Response(
            {'success': False, 'message': 'Admin only.'},
            status=status.HTTP_403_FORBIDDEN
        )

    try:
        user = User.objects.get(pk=pk)
    except User.DoesNotExist:
        return Response(
            {'success': False, 'message': 'User not found.'},
            status=status.HTTP_404_NOT_FOUND
        )

    user.is_active = not user.is_active
    user.save()

    return Response({
        'success': True,
        'data': {
            'id':        user.id,
            'isActive':  user.is_active,
            'message': 'activated' if user.is_active else 'deactivated',
        }
    })


# ── Admin: Librarian বানাও ────────────────────────────────
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def admin_make_librarian_view(request):
    """
    POST /api/auth/admin/make-librarian/
    Body: { userId, libraryId }
    """

    if not is_admin(request.user):
        return Response(
            {'success': False, 'message': 'Admin only.'},
            status=status.HTTP_403_FORBIDDEN
        )

    user_id    = request.data.get('userId')
    library_id = request.data.get('libraryId')

    if not user_id:
        return Response(
            {'success': False, 'message': 'userId is required.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        user = User.objects.get(pk=user_id)
    except User.DoesNotExist:
        return Response(
            {'success': False, 'message': 'User not found.'},
            status=status.HTTP_404_NOT_FOUND
        )

    # User কে librarian বানাও
    user.role = 'librarian'
    user.save()

    # Library assign করো
    if library_id:
        from library.models import Library
        try:
            library = Library.objects.get(pk=library_id)
            library.librarian = user
            library.save()
        except Library.DoesNotExist:
            pass

    return Response({
        'success': True,
        'data':    UserSerializer(user).data,
    })


# ── Admin: System-wide statistics ────────────────────────
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_stats_view(request):
    """GET /api/auth/admin/stats/"""

    if not is_admin(request.user):
        return Response(
            {'success': False, 'message': 'Admin only.'},
            status=status.HTTP_403_FORBIDDEN
        )
    

    from library.models  import Item, Library
    from loans.models    import Loan, LoanRequest

    total_users      = User.objects.filter(is_active=True).count()
    total_students   = User.objects.filter(role='reader',    is_active=True).count()
    total_librarians = User.objects.filter(role='librarian', is_active=True).count()
    total_books      = Item.objects.count()
    total_libraries  = Library.objects.count()
    active_loans     = Loan.objects.filter(status='Active').count()
    overdue_loans    = Loan.objects.filter(status='Overdue').count()
    pending_requests = LoanRequest.objects.filter(status='pending').count()
    # এই পুরো অংশটা replace করো admin_stats_view এ:
    try:
        from loans.models import Loan
        fine_list = Loan.objects.filter(status='Overdue')
        total_fine_amount = sum(
        float(loan.calculated_fine or 0)
        for loan in fine_list
        )
    except Exception:
        total_fine_amount = 0.0

    # সব 60 libraries — with stats
    libraries = Library.objects.all().order_by('type', 'department')
    lib_stats = []
    for lib in libraries:
        lib_books   = Item.objects.filter(library=lib).count()
        lib_active  = Loan.objects.filter(
            item__library=lib, status='Active'
        ).count()
        lib_overdue = Loan.objects.filter(
            item__library=lib, status='Overdue'
        ).count()
        lib_pending = LoanRequest.objects.filter(
            item__library=lib, status='pending'
        ).count()
        lib_stats.append({
            'id':            lib.id,
            'name':          lib.name,
            'department':    lib.department,
            'location':      lib.location,
            'type':          lib.type,
            'librarianName': lib.librarian.name if lib.librarian else None,
            'totalBooks':    lib_books,
            'activeLoans':   lib_active,
            'overdueLoans':  lib_overdue,
            'pendingLoans':  lib_pending,
        })

    return Response({
        'success': True,
        'data': {
            'overview': {
                'totalUsers':      total_users,
                'totalStudents':   total_students,
                'totalLibrarians': total_librarians,
                'totalBooks':      total_books,
                'totalLibraries':  total_libraries,
                'activeLoans':     active_loans,
                'overdueLoans':    overdue_loans,
                'pendingRequests': pending_requests,
                'totalFineAmount': round(total_fine_amount, 2),
            },
            'libraries': lib_stats,
        }
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def save_push_token_proxy(request):
    """POST /api/auth/push-token/ — notifications service এ forward করো"""
    from notifications.services import save_push_token
    token = request.data.get('token', '').strip()
    if not token:
        return Response({'success': False, 'message': 'Token required.'}, status=400)
    save_push_token(request.user, token)
    return Response({'success': True, 'data': None})