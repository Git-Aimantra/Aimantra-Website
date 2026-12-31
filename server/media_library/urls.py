from django.conf import settings
from django.urls import path, re_path
from django.views.decorators.cache import cache_control
from django.views.static import serve

from media_library.views import MediaDetail, MediaList, Uploads

urlpatterns = [
    path("admin/uploads", Uploads.as_view()),
    path("admin/media", MediaList.as_view()),
    path("admin/media/<int:id>", MediaDetail.as_view()),
]

if settings.STORAGE_DRIVER == "local":  # public uploads are served straight from disk
    urlpatterns.append(
        re_path(
            r"^uploads/(?P<path>.+)$",
            cache_control(public=True, max_age=2592000, immutable=True)(serve),
            {"document_root": settings.UPLOAD_DIR / "public"},
        )
    )
