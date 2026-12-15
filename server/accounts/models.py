"""The superadmin account (existing table; Django never alters it)."""
from django.db import models


class Admin(models.Model):
    email = models.TextField(unique=True)
    password_hash = models.TextField()
    token_version = models.IntegerField(default=0)  # bumped on a password change to sign out other sessions
    last_login_at = models.DateTimeField(null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = "admins"
