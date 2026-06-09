from rest_framework              import status
from rest_framework.decorators   import api_view, permission_classes
from rest_framework.permissions  import IsAuthenticated, AllowAny
from rest_framework.response     import Response
from django.db.models            import Q
from .models                     import Item, Library
from . import services as library_service
from .serializers import (
    ItemSerializer,
    ItemWithLibrariesSerializer,
    CreateItemSerializer,
    LibrarySerializer,
)


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def items_view(request):
    """GET /api/items/ — POST /api/items/"""

    if request.method == 'GET':
        item_type  = request.query_params.get('type')
        search     = request.query_params.get('search', '').strip()
        department = request.query_params.get('department', '').strip()

        # Librarian হলে শুধু নিজের library র books
        if request.user.role == 'librarian':
            managed_ids = request.user.managed_libraries.values_list('id', flat=True)
            queryset    = Item.objects.select_related('library').filter(
                library_id__in=managed_ids
            )
            if item_type in ('book', 'paper'):
                queryset = queryset.filter(type=item_type)
            if search:
                queryset = queryset.filter(
                    Q(title__icontains=search)  |
                    Q(author__icontains=search) |
                    Q(tag__icontains=search)
                )
        else:
            # Student/Admin — সব দেখবে
            queryset = library_service.get_items(
                item_type=item_type,
                search=search or None,
                department=department or None,
            )

        serializer = ItemWithLibrariesSerializer(queryset, many=True)
        return Response({'success': True, 'data': serializer.data})

    # POST — librarian only
    if request.user.role != 'librarian':
        return Response(
            {'success': False, 'message': 'Only librarians can add books.'},
            status=status.HTTP_403_FORBIDDEN
        )

    managed_libs = request.user.managed_libraries.all()
    if not managed_libs.exists():
        return Response(
            {'success': False, 'message': 'You have no library assigned. Contact admin.'},
            status=status.HTTP_403_FORBIDDEN
        )

    serializer = CreateItemSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(
            {'success': False, 'message': 'Invalid data.', 'errors': serializer.errors},
            status=status.HTTP_400_BAD_REQUEST
        )

    serializer.validated_data['library'] = managed_libs.first()
    item, error = library_service.create_item(
        validated_data=serializer.validated_data,
        librarian=request.user,
    )
    if error:
        return Response({'success': False, 'message': error}, status=400)

    return Response(
        {'success': True, 'data': ItemSerializer(item).data},
        status=status.HTTP_201_CREATED
    )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def item_detail_view(request, pk):
    """GET /api/items/{id}/"""
    item, error = library_service.get_item_by_id(pk)
    if error:
        return Response({'success': False, 'message': error}, status=404)

    other_copies = library_service.get_same_book_in_other_libraries(item)
    data         = ItemWithLibrariesSerializer(item).data
    data['otherLibraries'] = ItemWithLibrariesSerializer(
        other_copies, many=True
    ).data

    return Response({'success': True, 'data': data})


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def item_update_view(request, pk):
    """PATCH /api/items/{id}/update/"""

    if request.user.role != 'librarian':
        return Response(
            {'success': False, 'message': 'Librarians only.'},
            status=status.HTTP_403_FORBIDDEN
        )

    item, error = library_service.get_item_by_id(pk)
    if error:
        return Response({'success': False, 'message': error}, status=404)

    # Permission check — নিজের library র book হতে হবে
    managed_ids = request.user.managed_libraries.values_list('id', flat=True)
    if item.library_id not in managed_ids:
        return Response(
            {'success': False, 'message': 'You can only update books in your library.'},
            status=status.HTTP_403_FORBIDDEN
        )

    updated_item, error = library_service.update_item(item=item, data=request.data)
    if error:
        return Response({'success': False, 'message': error}, status=400)

    return Response({'success': True, 'data': ItemSerializer(updated_item).data})


@api_view(['GET'])
@permission_classes([AllowAny])   # ← AllowAny — Signup screen এ token নেই
def libraries_view(request):
    """GET /api/items/libraries/ — Signup screen এও দরকার"""
    libraries  = Library.objects.all().order_by('type', 'department')
    serializer = LibrarySerializer(libraries, many=True)
    return Response({'success': True, 'data': serializer.data})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def library_stats_view(request):
    """GET /api/items/stats/ — Librarian dashboard"""
    from loans.models import Loan, LoanRequest

    if request.user.role not in ('librarian', 'admin'):
        return Response({'success': False, 'message': 'Access denied.'}, status=403)

    managed_libs = request.user.managed_libraries.values_list('id', flat=True)

    total_books   = Item.objects.filter(library_id__in=managed_libs).count()
    total_active  = Loan.objects.filter(
        item__library_id__in=managed_libs, status='Active'
    ).count()
    total_overdue = Loan.objects.filter(
        item__library_id__in=managed_libs, status='Overdue'
    ).count()
    pending_reqs  = LoanRequest.objects.filter(
        item__library_id__in=managed_libs, status='pending'
    ).count()

    return Response({
        'success': True,
        'data': {
            'totalBooks':   total_books,
            'activeLoans':  total_active,
            'overdueLoans': total_overdue,
            'pendingReqs':  pending_reqs,
        }
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def search_suggestions_view(request):
    """GET /api/items/suggestions/ — Department based + popular"""
    from django.db.models import Count
    from loans.models import Loan

    user       = request.user
    department = user.department

    # User এর department এর books
    dept_books = Item.objects.select_related('library').filter(
        library__department__iexact=department,
        available_copies__gt=0,
    ).order_by('-created_at')[:5]

    # Popular books
    popular_ids = Loan.objects.values('item').annotate(
        count=Count('id')
    ).order_by('-count').values_list('item', flat=True)[:5]

    popular_books = Item.objects.select_related('library').filter(
        pk__in=popular_ids,
        available_copies__gt=0,
    )

    return Response({
        'success': True,
        'data': {
            'departmentBooks': ItemWithLibrariesSerializer(dept_books, many=True).data,
            'popularBooks':    ItemWithLibrariesSerializer(popular_books, many=True).data,
        }
    })