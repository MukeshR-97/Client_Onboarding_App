from calendar import monthrange
from datetime import datetime
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import AWSAccount
from .serializers import AWSAccountSerializer
from .aws_cost import get_monthly_cost
from accounts.permissions import AWSAccountsPermission


class AWSAccountViewSet(viewsets.ModelViewSet):
    queryset = AWSAccount.objects.all()
    serializer_class = AWSAccountSerializer
    permission_classes = [AWSAccountsPermission]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

    @action(detail=True, methods=["get"])
    def monthly_cost(self, request, pk=None):
        account = self.get_object()
        month = request.query_params.get("month")
        if not month:
            return Response({"error": "Month parameter is required."}, status=400)

        try:
            year, m = map(int, month.split("-"))

            start = f"{year}-{m:02d}-01"

            # Get first day of next month
            if m == 12:
                next_year = year + 1
                next_month = 1
            else:
                next_year = year
                next_month = m + 1

            end = f"{next_year}-{next_month:02d}-01"  # First day of next month (exclusive)

            data = get_monthly_cost(
                account.access_key,
                account.secret_key,
                account.region,
                start,
                end
            )

            return Response(data)

        except Exception as e:
            return Response({"error": str(e)}, status=500)