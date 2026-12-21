"""Key/value settings, e.g. the mail templates."""
from django.db import models


class Setting(models.Model):
    key = models.TextField(primary_key=True)
    value = models.JSONField()
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "settings"
