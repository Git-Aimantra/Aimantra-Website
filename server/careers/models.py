"""Career applications."""
from django.db import models


class JobApplication(models.Model):
    full_name = models.TextField()
    email = models.TextField()
    phone = models.TextField(default="")
    position = models.TextField(default="")
    experience = models.TextField(default="")
    portfolio_url = models.TextField(default="")
    introduction = models.TextField(default="")
    consent = models.BooleanField(default=False)
    resume_key = models.TextField(null=True)
    resume_name = models.TextField(null=True)
    resume_url = models.TextField(null=True)
    status = models.TextField(default="unread")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "job_applications"
        indexes = [models.Index(fields=["created_at"], name="job_applications_created_idx")]
