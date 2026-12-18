"""Every route lives under /api/; each app owns its routes in <app>/urls.py."""
from django.urls import include, path

handler404 = "common.views.not_found"

urlpatterns = [
    path("api/", include("common.urls")),
    path("api/", include("content.urls")),
    path("api/", include("accounts.urls")),
    path("api/", include("dashboard.urls")),
    path("api/", include("analytics.urls")),
    path("api/", include("enquiries.urls")),
    path("api/", include("careers.urls")),
    path("api/", include("media_library.urls")),
    path("api/", include("site_settings.urls")),
]
