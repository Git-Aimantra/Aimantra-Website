from django.urls import path

from careers.views import ApplicationDetail, ApplicationResume, Applications, CareersApply

urlpatterns = [
    path("careers/apply", CareersApply.as_view()),
    path("admin/applications", Applications.as_view()),
    path("admin/applications/<int:id>", ApplicationDetail.as_view()),
    path("admin/applications/<int:id>/resume", ApplicationResume.as_view()),
]
