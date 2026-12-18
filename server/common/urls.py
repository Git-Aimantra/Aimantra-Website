from django.urls import path

from common.views import Health

urlpatterns = [path("health", Health.as_view())]
