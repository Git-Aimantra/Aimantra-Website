from django.urls import path

from site_settings.views import MailPreview, MailSettings

urlpatterns = [
    path("admin/settings/mail", MailSettings.as_view()),
    path("admin/settings/mail/preview", MailPreview.as_view()),
]
