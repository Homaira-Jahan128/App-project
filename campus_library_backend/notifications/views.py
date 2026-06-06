from rest_framework.decorators  import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response    import Response
from .serializers               import NotificationSerializer
from . import services as notif_service


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def notifications_view(request):
    """GET /api/notifications/"""
    notifs     = notif_service.get_user_notifications(request.user)
    serializer = NotificationSerializer(notifs, many=True)
    return Response({'success': True, 'data': serializer.data})


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def mark_read_view(request, pk):
    """PATCH /api/notifications/{id}/read/"""
    success, error = notif_service.mark_notification_read(
        notification_id=pk,
        user=request.user,
    )
    if not success:
        return Response({'success': False, 'message': error}, status=404)
    return Response({'success': True, 'data': None})


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def mark_all_read_view(request):
    """PATCH /api/notifications/read-all/"""
    notif_service.mark_all_notifications_read(request.user)
    return Response({'success': True, 'data': None})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def save_push_token_view(request):
    """
    POST /api/notifications/push-token/
    Phone এর push token save করো
    """
    token = request.data.get('token', '').strip()

    if not token:
        return Response(
            {'success': False, 'message': 'Token is required.'},
            status=400
        )

    notif_service.save_push_token(request.user, token)
    return Response({'success': True, 'data': None})