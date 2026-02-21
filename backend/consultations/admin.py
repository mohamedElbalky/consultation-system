from django.contrib import admin

# Register your models here.
from .models import Patient, Consultation


admin.site.register(Patient)
admin.site.register(Consultation)
