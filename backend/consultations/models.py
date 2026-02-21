from django.db import models

# Create your models here.

class Patient(models.Model):
    full_name = models.CharField(max_length=255, db_index=True)
    date_of_birth = models.DateField()
    email = models.EmailField(unique=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.full_name} ({self.email})"


class Consultation(models.Model):
    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name='consultations')
    symptoms = models.TextField()
    diagnosis = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    ai_summary = models.TextField(null=True, blank=True)

    def __str__(self):
        return f"Consultation for {self.patient.full_name} on {self.created_at.date()}"

