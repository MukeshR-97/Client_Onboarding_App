from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from .models import Client, Agreement, Invoice, InvestigationNote
from .serializers import (
    ClientSerializer,
    AgreementSerializer,
    InvoiceSerializer,
    InvestigationSerializer
)

from accounts.permissions import (
    IsAdminOrManagement, IsAccountsReadWrite, IsComplianceReadOnly
)

# ✅ CLIENT
class ClientViewSet(viewsets.ModelViewSet):
    queryset = Client.objects.prefetch_related(
        'agreements',
        'invoices',
        'investigations'
    ).order_by('-created_at')

    serializer_class = ClientSerializer
    permission_classes = [IsAdminOrManagement | IsAccountsReadWrite | IsComplianceReadOnly]


# ✅ AGREEMENT
class AgreementViewSet(viewsets.ModelViewSet):
    queryset = Agreement.objects.select_related('client').order_by('-effective_date')
    serializer_class = AgreementSerializer
    permission_classes = [IsAdminOrManagement | IsAccountsReadWrite | IsComplianceReadOnly]


# ✅ INVOICE
class InvoiceViewSet(viewsets.ModelViewSet):
    queryset = Invoice.objects.select_related('client').order_by('-uploaded_at')
    serializer_class = InvoiceSerializer
    permission_classes = [IsAdminOrManagement | IsAccountsReadWrite | IsComplianceReadOnly]


# ✅ INVESTIGATION
class InvestigationViewSet(viewsets.ModelViewSet):
    queryset = InvestigationNote.objects.select_related(
        'client',
        'created_by'
    ).order_by('-created_at')

    serializer_class = InvestigationSerializer
    permission_classes = [IsAdminOrManagement | IsAccountsReadWrite | IsComplianceReadOnly]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)