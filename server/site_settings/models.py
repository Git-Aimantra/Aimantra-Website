"""Key/value settings, e.g. the mail templates (existing table; Django never alters it)."""
from django.db import models


class Setting(models.Model):
    key = models.TextField(primary_key=True)
    value = models.JSONField()
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = "settings"
