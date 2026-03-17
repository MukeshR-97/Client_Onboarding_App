# aws_accounts/urls.py
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AWSAccountViewSet

router = DefaultRouter()
router.register("aws-accounts", AWSAccountViewSet, basename="awsaccount")

urlpatterns = [
    path("", include(router.urls)),  # important: include(router.urls)
]