from rest_framework import serializers
from .models import Client, Agreement, Invoice, InvestigationNote
from accounts.serializers import UserSerializer


class AgreementSerializer(serializers.ModelSerializer):
    class Meta:
        model = Agreement
        fields = '__all__'


class InvoiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Invoice
        fields = '__all__'


class InvestigationSerializer(serializers.ModelSerializer):
    created_by = UserSerializer(read_only=True)

    class Meta:
        model = InvestigationNote
        fields = '__all__'
        read_only_fields = ['created_by', 'created_at']


class ClientSerializer(serializers.ModelSerializer):

    agreements = AgreementSerializer(many=True, read_only=True)
    invoices = InvoiceSerializer(many=True, read_only=True)
    investigations = InvestigationSerializer(many=True, read_only=True)

    class Meta:
        model = Client
        fields = '__all__'