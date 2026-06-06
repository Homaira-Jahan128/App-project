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

    tokens = get_tokens_for_user(user)

    return Response({
        'success': True,
        'data': {
            'user':  UserSerializer(user).data,
            'token': tokens['token'],
        }
    })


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
    from datetime        import date

    # Overall stats
    total_users      = User.objects.filter(is_active=True).count()
    total_students   = User.objects.filter(role='reader',    is_active=True).count()
    total_librarians = User.objects.filter(role='librarian', is_active=True).count()
    total_books      = Item.objects.count()
    total_libraries  = Library.objects.count()
    active_loans     = Loan.objects.filter(status='Active').count()
    overdue_loans    = Loan.objects.filter(status='Overdue').count()
    pending_requests = LoanRequest.objects.filter(status='pending').count()
    total_fines      = Loan.objects.filter(
        status='Overdue'
    ).values_list('fine_amount', flat=True)
    total_fine_amount = sum(float(f) for f in total_fines)

    # Per-library stats
    libraries = Library.objects.prefetch_related('items').all()
    lib_stats = []
    for lib in libraries:
        lib_books   = lib.items.count()
        lib_active  = Loan.objects.filter(
            item__library=lib, status='Active'
        ).count()
        lib_overdue = Loan.objects.filter(
            item__library=lib, status='Overdue'
        ).count()
        lib_stats.append({
            'id':            lib.id,
            'name':          lib.name,
            'department':    lib.department,
            'type':          lib.type,
            'librarianName': lib.librarian.name if lib.librarian else None,
            'totalBooks':    lib_books,
            'activeLoans':   lib_active,
            'overdueLoans':  lib_overdue,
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