from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import LibrarianRequest

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    """User info — frontend এ পাঠানোর জন্য"""

    class Meta:
        model  = User
        fields = [
            'id', 'name', 'email', 'role',
            'department', 'roll_number', 'session',
            'is_approved',
        ]

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['rollNumber'] = data.pop('roll_number', '')
        data['isApproved'] = data.pop('is_approved', True)
        # role হুবহু পাঠাও: 'reader', 'librarian', 'admin'
        return data


class RegisterSerializer(serializers.ModelSerializer):
    """New user register"""

    password   = serializers.CharField(write_only=True, min_length=6)
    rollNumber = serializers.CharField(
        required=False, allow_blank=True, write_only=True, default=''
    )
    libraryId  = serializers.IntegerField(
        required=False, allow_null=True, write_only=True
    )

    class Meta:
        model  = User
        fields = [
            'name', 'email', 'password', 'role',
            'department', 'rollNumber', 'session', 'libraryId',
        ]

    def create(self, validated_data):
        roll_number = validated_data.pop('rollNumber', '')
        library_id  = validated_data.pop('libraryId', None)
        password    = validated_data.pop('password')
        role        = validated_data.get('role', 'reader')

        is_approved = role != 'librarian'

        user = User(
            roll_number=roll_number,
            is_approved=is_approved,
            **validated_data
        )
        user.set_password(password)
        user.save()

        # Librarian request তৈরি করো — selected library সহ
        if role == 'librarian':
            from library.models import Library
            library_obj = None
            if library_id:
                try:
                    library_obj = Library.objects.get(pk=library_id)
                except Library.DoesNotExist:
                    pass

            from .models import LibrarianRequest
            LibrarianRequest.objects.create(
                user=user,
                department=validated_data.get('department', ''),
                requested_library=library_obj,
            )

        return user


class LibrarianRequestSerializer(serializers.ModelSerializer):
    """Librarian approval request"""

    user_name       = serializers.CharField(source='user.name',       read_only=True)
    user_email      = serializers.CharField(source='user.email',      read_only=True)
    user_department = serializers.CharField(source='user.department', read_only=True)

    class Meta:
        model  = LibrarianRequest
        fields = [
            'id', 'user_name', 'user_email', 'user_department',
            'department', 'note', 'status', 'reject_reason', 'created_at',
        ]

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['userName']       = data.pop('user_name')
        data['userEmail']      = data.pop('user_email')
        data['userDepartment'] = data.pop('user_department')
        data['rejectReason']   = data.pop('reject_reason')
        data['createdAt']      = data.pop('created_at')
        return data


class LoginSerializer(serializers.Serializer):
    email    = serializers.EmailField()
    password = serializers.CharField()