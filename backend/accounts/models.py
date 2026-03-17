from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    ROLE_CHOICES = [
        ('ADMIN', 'Admin'),
        ('MANAGEMENT', 'Management'),
        ('COMPLIANCE', 'Compliance'),
        ('ACCOUNTS', 'Accounts'),
    ]

    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='ACCOUNTS')

    def __str__(self):
        return f"{self.username} - {self.role}"