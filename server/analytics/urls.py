from django.urls import path

from analytics.views import AnalyticsOverview, AnalyticsStatus

urlpatterns = [
    path("admin/analytics/overview", AnalyticsOverview.as_view()),
    path("admin/analytics/status", AnalyticsStatus.as_view()),
]
