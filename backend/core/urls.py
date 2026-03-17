from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from django.conf import settings
from django.conf.urls.static import static
from rest_framework_simplejwt.views import TokenRefreshView

from clients.views import (
    ClientViewSet,
    AgreementViewSet,
    InvoiceViewSet,
    InvestigationViewSet
)

router = DefaultRouter()
router.register(r'clients', ClientViewSet)
router.register(r'agreements', AgreementViewSet)
router.register(r'invoices', InvoiceViewSet)
router.register(r'investigations', InvestigationViewSet)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('accounts.urls')),
    path('api/', include(router.urls)),  # clients, agreements, invoices, investigations
    path('api/auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path("api/", include("aws_accounts.urls")),  # aws accounts
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)