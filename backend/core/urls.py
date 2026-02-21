from django.contrib import admin
from django.urls import path, include
from drf_yasg.views import get_schema_view
from drf_yasg import openapi
from rest_framework import permissions

from .views import avalablity_check

schema_view = get_schema_view(
    openapi.Info(
        title="Consultation Management API",
        default_version='v1',
        description="API for managing patients and consultations with AI-powered summaries"
    ),
    public=True,
    permission_classes=[permissions.AllowAny],
)


urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/v1/', include([
        path('check/', avalablity_check, name='availability-check'),
        path('', include('consultations.urls')),
    ])),
    # Swagger / Redoc docs
    path('swagger/', schema_view.with_ui('swagger', cache_timeout=0), name='schema-swagger-ui'),
    path('redoc/', schema_view.with_ui('redoc', cache_timeout=0), name='schema-redoc'),
]
