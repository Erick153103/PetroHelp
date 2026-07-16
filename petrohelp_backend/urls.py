"""
URL configuration for petrohelp_backend project.
"""
from django.contrib import admin
from django.urls import path, include
from rest_framework.authtoken.views import obtain_auth_token
from tickets.views import MeView

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/login/', obtain_auth_token),
    path('api/auth/me/', MeView.as_view()),
    path('api/', include('tickets.urls')),
]
