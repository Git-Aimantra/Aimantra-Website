"""CMS sections and their version history."""
from django.db import models


class ContentSection(models.Model):
    """One row per editable site section; the section's content lives in data (JSON)."""

    key = models.TextField(primary_key=True)
    data = models.JSONField()
    updated_at = models.DateTimeField(auto_now=True)
    updated_by = models.IntegerField(null=True)

    class Meta:
        db_table = "content_sections"


class ContentRevision(models.Model):
    """An earlier version of a section: one row per save (the newest 20 per section are kept)."""

    key = models.TextField()
    data = models.JSONField()
    created_at = models.DateTimeField(auto_now_add=True)
    created_by = models.IntegerField(null=True)

    class Meta:
        db_table = "content_revisions"
        indexes = [models.Index(fields=["key", "created_at"], name="content_revisions_key_idx")]
