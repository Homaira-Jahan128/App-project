from rest_framework import serializers
from django.contrib.auth import get_user_model

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    """User info — frontend এ পাঠানোর জন্য"""

    class Meta:
        model  = User
        fields = [
            'id', 'name', 'email', 'role',
            'department', 'roll_number', 'session',
        ]

    def to_representation(self, instance):
        """roll_number → rollNumber, camelCase এ convert করো"""
        data = super().to_representation(instance)
        # roll_number field টা rollNumber নামে পাঠাবো
        # কারণ frontend এ rollNumber নামে expect করা হচ্ছে
        data['rollNumber'] = data.pop('roll_number', '')
        return data


class RegisterSerializer(serializers.ModelSerializer):
    """New user register"""

    password   = serializers.CharField(write_only=True, min_length=6)
    rollNumber = serializers.CharField(
        required=False, allow_blank=True, write_only=True, default=''
    )

    class Meta:
        model  = User
        fields = [
            'name', 'email', 'password', 'role',
            'department', 'rollNumber', 'session',
        ]

    def create(self, validated_data):
        # Frontend rollNumber পাঠায়, backend এ roll_number
        roll_number = validated_data.pop('rollNumber', '')
        password    = validated_data.pop('password')

        user = User(roll_number=roll_number, **validated_data)
        user.set_password(password)
        user.save()
        return user


class LoginSerializer(serializers.Serializer):
    """Login — শুধু email আর password"""

    email    = serializers.EmailField()
    password = serializers.CharField()