from rest_framework import serializers
from .models import Patient, Consultation


class PatientSerializer(serializers.ModelSerializer):
    class Meta:
        model = Patient
        fields = ['id', 'full_name', 'date_of_birth', 'email']
        read_only_fields = ['id']


    def validate_email(self, value):
        return value.lower().strip()

    def validate_full_name(self, value):
        value = value.strip()
        if len(value) < 2:
            raise serializers.ValidationError("Full name must be at least 2 characters.")
        return value


class ConsultationSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.full_name', read_only=True)

    class Meta:
        model = Consultation
        fields = ['id', 'patient', 'patient_name', 'symptoms', 'diagnosis', 'created_at', 'ai_summary']
        read_only_fields = ['id', 'created_at', 'ai_summary', 'patient_name']

    def validate_symptoms(self, value):
        value = value.strip()
        if len(value) < 5:
            raise serializers.ValidationError("Symptoms description must be at least 5 characters.")
        return value
