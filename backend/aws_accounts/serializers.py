from rest_framework import serializers
from .models import AWSAccount


class AWSAccountSerializer(serializers.ModelSerializer):

    class Meta:
        model = AWSAccount
        fields = "__all__"
        read_only_fields = ["created_by"]