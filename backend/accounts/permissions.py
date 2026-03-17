from rest_framework.permissions import BasePermission, SAFE_METHODS

class IsAdminOrManagement(BasePermission):
    """Full access for Admin and Management"""
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role in ["ADMIN", "MANAGEMENT"]

class IsAccountsReadWrite(BasePermission):
    """Accounts: Read-only for dashboard/client/agreement, read/write for invoice/investigation"""
    def has_permission(self, request, view):
        if not request.user.is_authenticated or request.user.role != "ACCOUNTS":
            return False
        if request.method in SAFE_METHODS:  # GET, HEAD, OPTIONS
            return True
        # Write access only for Invoice and Investigation views
        return view.__class__.__name__ in ["InvoiceViewSet", "InvestigationViewSet"]

class IsComplianceReadOnly(BasePermission):
    """Compliance: Read-only for everything"""
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == "COMPLIANCE" and request.method in SAFE_METHODS

class AWSAccountsPermission(BasePermission):
    """
    Admin & Management: full access
    Accounts & Compliance: read-only (GET only)
    """
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False

        if request.user.role in ["ADMIN", "MANAGEMENT"]:
            return True  # Full access

        if request.user.role in ["ACCOUNTS", "COMPLIANCE"]:
            return request.method in SAFE_METHODS  # Read-only

        return False