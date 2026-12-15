from django.urls import path

from dashboard.views import Dashboard

urlpatterns = [path("admin/dashboard", Dashboard.as_view())]
