from django.urls import path
from .views import patient_list, patient_detail, consultation_list, consultation_detail, consultation_generate_summary

urlpatterns = [
    path('patients/', patient_list, name='patient-list'),
    path('patients/<int:pk>/', patient_detail, name='patient-detail'),
    path('consultations/', consultation_list, name='consultation-list'),
    path('consultations/<int:pk>/', consultation_detail, name='consultation-detail'),
    path('consultations/<int:pk>/generate-summary/', consultation_generate_summary, name='consultation-generate-summary'),
]
