from django.urls import path

from accounts.views import Login, Logout, Me, Password

urlpatterns = [
    path("admin/auth/login", Login.as_view()),
    path("admin/auth/logout", Logout.as_view()),
    path("admin/auth/me", Me.as_view()),
    path("admin/auth/password", Password.as_view()),
]
