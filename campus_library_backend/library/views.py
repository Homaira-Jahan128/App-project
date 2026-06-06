from rest_framework              import status
from rest_framework.decorators   import api_view, permission_classes
from rest_framework.permissions  import IsAuthenticated
from rest_framework.response     import Response
from . import services as library_service
from .serializers import (
    ItemSerializer,
    ItemWithLibrariesSerializer,
    CreateItemSerializer,
    LibrarySerializer,
)


# @api_view(['GET', 'POST'])
# @permission_classes([IsAuthenticated])
# def items_view(request):
#     """GET /api/items/ — POST /api/items/"""

#     if request.method == 'GET':
#         item_type = request.query_params.get('type')
#         search    = request.query_params.get('search', '').strip()
#         queryset  = library_service.get_items(item_type, search or None)
#         serializer = ItemWithLibrariesSerializer(queryset, many=True)
#         return Response({'success': True, 'data': serializer.data})

#     if request.user.role != 'librarian':
#         return Response(
#             {'success': False, 'message': 'Only librarians can add books.'},
#             status=status.HTTP_403_FORBIDDEN
#         )

#     serializer = CreateItemSerializer(data=request.data)
#     if not serializer.is_valid():
#         return Response(
#             {'success': False, 'message': 'Invalid data.', 'errors': serializer.errors},
#             status=status.HTTP_400_BAD_REQUEST
#         )

#     item, error = library_service.create_item(
#         validated_data=serializer.validated_data,
#         librarian=request.user,
#     )
#     if error:
#         return Response(
#             {'success': False, 'message': error},
#             status=status.HTTP_400_BAD_REQUEST
#         )

#     return Response(
#         {'success': True, 'data': ItemSerializer(item).data},
#         status=status.HTTP_201_CREATED
#     )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def item_detail_view(request, pk):
    """GET /api/items/{id}/ — সবাই দেখতে পারবে"""

    item, error = library_service.get_item_by_id(pk)
    if error:
        return Response(
            {'success': False, 'message': error},
            status=status.HTTP_404_NOT_FOUND
        )

    other_copies = library_service.get_same_book_in_other_libraries(item)
    data         = ItemWithLibrariesSerializer(item).data
    data['otherLibraries'] = ItemWithLibrariesSerializer(
        other_copies, many=True
    ).data

    return Response({'success': True, 'data': data})


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def item_update_view(request, pk):
    """
    PATCH /api/items/{id}/update/
    Librarian বই এর copies ও info update করতে পারবে।
    শুধু নিজের library র book update করতে পারবে।
    """

    if request.user.role != 'librarian':
        return Response(
            {'success': False, 'message': 'Librarians only.'},
            status=status.HTTP_403_FORBIDDEN
        )

    item, error = library_service.get_item_by_id(pk)
    if error:
        return Response(
            {'success': False, 'message': error},
            status=status.HTTP_404_NOT_FOUND
        )

    # Permission check — শুধু নিজের library র book update করতে পারবে
    if item.library.librarian != request.user:
        return Response(
            {
                'success': False,
                'message': 'You can only update books in your library.',
            },
            status=status.HTTP_403_FORBIDDEN
        )

    updated_item, error = library_service.update_item(
        item=item,
        data=request.data,
    )
    if error:
        return Response(
            {'success': False, 'message': error},
            status=status.HTTP_400_BAD_REQUEST
        )

    return Response({
        'success': True,
        'data':    ItemSerializer(updated_item).data,
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def libraries_view(request):
    """GET /api/items/libraries/"""
    libraries  = library_service.get_all_libraries()
    serializer = LibrarySerializer(libraries, many=True)
    return Response({'success': True, 'data': serializer.data})


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def items_view(request):
    if request.method == 'GET':
        item_type = request.query_params.get('type')
        search    = request.query_params.get('search', '').strip()
        queryset  = library_service.get_items(item_type, search or None)
        serializer = ItemWithLibrariesSerializer(queryset, many=True)
        return Response({'success': True, 'data': serializer.data})

    if request.user.role != 'librarian':
        return Response(
            {'success': False, 'message': 'Only librarians can add books.'},
            status=status.HTTP_403_FORBIDDEN
        )

    serializer = CreateItemSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(
            {'success': False, 'message': 'Invalid data.', 'errors': serializer.errors},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Librarian এর managed library automatically assign করো
    managed_libs = request.user.managed_libraries.all()
    if managed_libs.exists():
        # POST data তে library না দিলে librarian এর first library use করো
        if 'library' not in request.data or not request.data['library']:
            serializer.validated_data['library'] = managed_libs.first()

    item, error = library_service.create_item(
        validated_data=serializer.validated_data,
        librarian=request.user,
    )
    if error:
        return Response(
            {'success': False, 'message': error},
            status=status.HTTP_400_BAD_REQUEST
        )

    return Response(
        {'success': True, 'data': ItemSerializer(item).data},
        status=status.HTTP_201_CREATED
    )




@api_view(['GET'])
@permission_classes([IsAuthenticated])
def library_stats_view(request):
    """
    GET /api/items/stats/
    Librarian dashboard এর জন্য statistics
    """
    from loans.models import Loan, LoanRequest

    if request.user.role != 'librarian':
        return Response(
            {'success': False, 'message': 'Librarians only.'},
            status=status.HTTP_403_FORBIDDEN
        )

    from .models import Item
    from datetime import date

    # এই librarian এর managed libraries
    managed_libs = request.user.managed_libraries.values_list('id', flat=True)

    total_books   = Item.objects.filter(library_id__in=managed_libs).count()
    total_active  = Loan.objects.filter(
        item__library_id__in=managed_libs,
        status='Active'
    ).count()
    total_overdue = Loan.objects.filter(
        item__library_id__in=managed_libs,
        status='Overdue'
    ).count()
    pending_reqs  = LoanRequest.objects.filter(
        item__library_id__in=managed_libs,
        status='pending'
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