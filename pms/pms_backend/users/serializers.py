import secrets

from django.contrib.auth.hashers import make_password
from rest_framework import serializers

from . models import BaseUser

class UserDetailsSerializer(serializers.ModelSerializer):
    class Meta:
        model = BaseUser
        fields = ['id', 'first_name', 'last_name', 'user_type']

class CreateUserProfilesSerializer(serializers.ModelSerializer):
    user_type = serializers.CharField(required=True)
    password = serializers.CharField(required=True)
    class Meta:
        model = BaseUser
        fields = ['first_name', 'middle_name', 'last_name', 'email', 'password', 'user_type']

    def create(self, validated_data):
        return BaseUser.objects.create_user(
            email=validated_data['email'],
            first_name=validated_data['first_name'],
            last_name=validated_data['last_name'],
            user_type=validated_data['user_type'],
            password=validated_data['password'],
            middle_name=validated_data.get('middle_name', '')
        )
