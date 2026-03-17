from django.db import models
from django.conf import settings

class AWSAccount(models.Model):

    client = models.ForeignKey(
        "clients.Client",
        on_delete=models.CASCADE,
        related_name="aws_accounts"
    )

    account_id = models.CharField(max_length=20)
    account_name = models.CharField(max_length=255)

    access_key = models.CharField(max_length=255)
    secret_key = models.CharField(max_length=255)

    region = models.CharField(max_length=50, default="us-east-1")

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.account_name} ({self.account_id})"