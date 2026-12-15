"""Contact form submissions (existing table; Django never alters it)."""
from django.db import models


class Enquiry(models.Model):
    type = models.TextField(default="contact")
    name = models.TextField()
    email = models.TextField()
    company = models.TextField(default="")
    phone = models.TextField(default="")
    message = models.TextField(default="")
    meta = models.JSONField(default=dict)
    status = models.TextField(default="unread")  # unread | read
    admin_mail_status = models.TextField(default="pending")  # pending | sent | failed | skipped
    reply_mail_status = models.TextField(default="pending")
    mail_error = models.TextField(null=True)
    read_at = models.DateTimeField(null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = False
        db_table = "enquiries"
