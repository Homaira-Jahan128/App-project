from rest_framework              import status
from rest_framework.decorators   import api_view, permission_classes
from rest_framework.permissions  import IsAuthenticated
from rest_framework.response     import Response
from .serializers                import (
    LoanSerializer,
    LoanRequestSerializer,
    CreateLoanRequestSerializer,
)
from . import services as loan_service
from notifications import services as notif_service


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def my_loans_view(request):
    """GET /api/loans/"""
    loans      = loan_service.get_student_loans(request.user)
    serializer = LoanSerializer(loans, many=True)
    return Response({'success': True, 'data': serializer.data})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_request_view(request):
    """POST /api/loan-requests/"""

    serializer = CreateLoanRequestSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(
            {'success': False, 'message': 'Invalid data.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    loan_req, error = loan_service.create_loan_request(
        user=request.user,
        book_id=serializer.validated_data['bookId'],
        duration_days=serializer.validated_data['durationDays'],
        library_id=serializer.validated_data.get('libraryId'),
    )

    if error:
        return Response(
            {'success': False, 'message': error},
            status=status.HTTP_400_BAD_REQUEST
        )

    return Response(
        {'success': True, 'data': LoanRequestSerializer(loan_req).data},
        status=status.HTTP_201_CREATED
    )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def all_requests_view(request):
    """GET /api/loan-requests/pending/ — শুধু নিজের library র requests"""

    if request.user.role != 'librarian':
        return Response(
            {'success': False, 'message': 'Librarians only.'},
            status=status.HTTP_403_FORBIDDEN
        )

    requests   = loan_service.get_pending_requests_for_librarian(request.user)
    serializer = LoanRequestSerializer(requests, many=True)
    return Response({'success': True, 'data': serializer.data})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def approve_request_view(request, pk):
    """POST /api/loan-requests/{id}/approve/"""

    if request.user.role != 'librarian':
        return Response(
            {'success': False, 'message': 'Librarians only.'},
            status=status.HTTP_403_FORBIDDEN
        )

    loan, error = loan_service.approve_loan_request(
        request_id=pk,
        librarian=request.user,
    )

    if error:
        return Response(
            {'success': False, 'message': error},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Student কে notification পাঠাও
    notif_service.send_notification(
        user=loan.user,
        notif_type='request_approved',
        title='Request Approved! 🎉',
        message=(
            f'Your request for "{loan.item.title}" from '
            f'"{loan.item.library.name}" has been approved. '
            f'Due date: {loan.due_date}. Please collect from the library.'
        ),
        ref_id=loan.request_id,
        ref_type='loan_request',
    )

    return Response({'success': True, 'data': None})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def reject_request_view(request, pk):
    """POST /api/loan-requests/{id}/reject/"""

    if request.user.role != 'librarian':
        return Response(
            {'success': False, 'message': 'Librarians only.'},
            status=status.HTTP_403_FORBIDDEN
        )

    reason = request.data.get('reason', 'Not specified.')

    loan_req, error = loan_service.reject_loan_request(
        request_id=pk,
        librarian=request.user,
        reason=reason,
    )

    if error:
        return Response(
            {'success': False, 'message': error},
            status=status.HTTP_400_BAD_REQUEST
        )

    notif_service.send_notification(
        user=loan_req.user,
        notif_type='request_rejected',
        title='Request Rejected',
        message=(
            f'Your request for "{loan_req.item.title}" was rejected. '
            f'Reason: {reason}'
        ),
        ref_id=loan_req.id,
        ref_type='loan_request',
    )

    return Response({'success': True, 'data': None})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def all_loans_view(request):
    """GET /api/loans/all/ — librarian dashboard"""

    if request.user.role != 'librarian':
        return Response(
            {'success': False, 'message': 'Librarians only.'},
            status=status.HTTP_403_FORBIDDEN
        )

    loans      = loan_service.get_all_loans()
    serializer = LoanSerializer(loans, many=True)
    return Response({'success': True, 'data': serializer.data})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def return_loan_view(request, pk):
    """POST /api/loans/{id}/return/"""

    if request.user.role != 'librarian':
        return Response(
            {'success': False, 'message': 'Librarians only.'},
            status=status.HTTP_403_FORBIDDEN
        )

    loan, error = loan_service.process_return(
        loan_id=pk,
        librarian=request.user,
    )

    if error:
        return Response(
            {'success': False, 'message': error},
            status=status.HTTP_404_NOT_FOUND
        )

    # Fine আছে কিনা দেখে notification পাঠাও
    if loan.fine_amount > 0:
        notif_service.send_notification(
            user=loan.user,
            notif_type='overdue_alert',
            title='Fine Applied ⚠️',
            message=(
                f'"{loan.item.title}" returned {loan.days_overdue} day(s) late. '
                f'Fine: ৳{loan.fine_amount}. Please pay at the library.'
            ),
            ref_id=loan.id,
            ref_type='loan',
        )
    else:
        notif_service.send_notification(
            user=loan.user,
            notif_type='request_approved',
            title='Book Returned ✓',
            message=f'"{loan.item.title}" returned successfully. No fine applied.',
            ref_id=loan.id,
            ref_type='loan',
        )

    return Response({
        'success': True,
        'data': {
            'daysOverdue': loan.days_overdue,
            'fineAmount':  str(loan.fine_amount),
        }
    })