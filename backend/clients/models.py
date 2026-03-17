from django.db import models
from django.conf import settings


class Client(models.Model):

    CLOUD_CHOICES = [
        ('AWS', 'Amazon Web Services'),
        ('AZURE', 'Microsoft Azure'),
        ('GCP', 'Google Cloud Platform'),
    ]

    INDUSTRY_CHOICES = [
        ('IT', 'IT Services'),
        ('FINANCE', 'Finance'),
        ('HEALTHCARE', 'Healthcare'),
        ('EDUCATION', 'Education'),
        ('RETAIL', 'Retail'),
        ('OTHER', 'Other'),
    ]

    name = models.CharField(max_length=255)
    gst_number = models.CharField(max_length=100)
    address = models.TextField()

    industry = models.CharField(max_length=100, choices=INDUSTRY_CHOICES)
    cloud_type = models.CharField(max_length=20, choices=CLOUD_CHOICES)

    # Contacts
    management_mobile = models.CharField(max_length=20)
    management_email = models.EmailField()

    accounts_head_mobile = models.CharField(max_length=20)
    accounts_email = models.EmailField()

    # Business percentages
    discount_percentage = models.DecimalField(max_digits=5, decimal_places=2)
    managed_service_percentage = models.DecimalField(max_digits=5, decimal_places=2)

    onboard_date = models.DateField(auto_now_add=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


# ✅ AGREEMENT (No Version)
class Agreement(models.Model):

    client = models.ForeignKey(
        Client,
        on_delete=models.CASCADE,
        related_name="agreements"
    )

    document = models.FileField(upload_to='agreements/')
    effective_date = models.DateField()
    expiry_date = models.DateField()

    def __str__(self):
        return f"{self.client.name} Agreement"


# ✅ INVOICE (Replaces KYC)
class Invoice(models.Model):
    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('SETTLED', 'Settled'),
    ]
    client = models.ForeignKey(
        Client,
        on_delete=models.CASCADE,
        related_name="invoices"
    )

    invoice_name = models.CharField(max_length=255)
    invoice_document = models.FileField(upload_to='invoices/')
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='PENDING')
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.client.name} - {self.invoice_name}"


# ✅ INVESTIGATION
class InvestigationNote(models.Model):

    client = models.ForeignKey(
        Client,
        on_delete=models.CASCADE,
        related_name="investigations"
    )

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name="investigations"
    )

    note = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.client.name} Investigation"