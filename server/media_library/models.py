"""Every file uploaded through the admin."""
from django.db import models


class Media(models.Model):
    storage_key = models.TextField()
    url = models.TextField()
    filename = models.TextField()
    mime = models.TextField()
    size = models.IntegerField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "media"
