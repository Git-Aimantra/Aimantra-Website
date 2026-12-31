from django.urls import path

from analytics.views import AnalyticsOverview

urlpatterns = [
    path("admin/analytics/overview", AnalyticsOverview.as_view()),
]
