from django.urls import path

from content.views import Content, ContentDetail, ContentList, RevisionDetail, Revisions

urlpatterns = [
    path("content", Content.as_view()),
    path("admin/content", ContentList.as_view()),
    path("admin/content/<str:key>", ContentDetail.as_view()),
    path("admin/content/<str:key>/revisions", Revisions.as_view()),
    path("admin/content/<str:key>/revisions/<int:id>", RevisionDetail.as_view()),
]
