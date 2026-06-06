from rest_framework import serializers
from .models        import Notification


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Notification
        fields = ['id', 'type', 'title', 'message', 'is_read', 'created_at']

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['isRead']     = data.pop('is_read')
        data['createdAt']  = data.pop('created_at')
        return data