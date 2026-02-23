import pytest
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient

from consultations.models import Consultation, Patient


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def patient_data():
    return {
        "full_name": "John Doe",
        "date_of_birth": "1990-05-15",
        "email": "john.doe@example.com",
    }


@pytest.fixture
def patient(db, patient_data):
    return Patient.objects.create(**patient_data)


@pytest.fixture
def consultation(db, patient):
    return Consultation.objects.create(
        patient=patient,
        symptoms="Fever, headache, and fatigue for 3 days",
        diagnosis="Suspected viral infection",
    )


# ------------ Patient Tests -------------


@pytest.mark.django_db
class TestPatientAPI:
    def test_create_patient(self, api_client, patient_data):
        url = reverse("patient-list")
        response = api_client.post(url, patient_data, format="json")
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data["full_name"] == patient_data["full_name"]
        assert response.data["email"] == patient_data["email"]

    def test_create_patient_duplicate_email(self, api_client, patient, patient_data):
        url = reverse("patient-list")
        response = api_client.post(url, patient_data, format="json")
        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_create_patient_missing_required_field(self, api_client):
        url = reverse("patient-list")
        response = api_client.post(url, {"full_name": "Jane"}, format="json")
        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_list_patients(self, api_client, patient):
        url = reverse("patient-list")
        response = api_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert response.data["count"] >= 1

    def test_retrieve_patient(self, api_client, patient):
        url = reverse("patient-detail", kwargs={"pk": patient.pk})
        response = api_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert response.data["id"] == patient.pk

    def test_retrieve_patient_not_found(self, api_client):
        url = reverse("patient-detail", kwargs={"pk": 99999})
        response = api_client.get(url)
        assert response.status_code == status.HTTP_404_NOT_FOUND


# ---------- Consultation Tests -------------


@pytest.mark.django_db
class TestConsultationAPI:
    def test_create_consultation(self, api_client, patient):
        url = reverse("consultation-list")
        data = {
            "patient": patient.pk,
            "symptoms": "Persistent cough and sore throat",
            "diagnosis": "Upper respiratory tract infection",
        }
        response = api_client.post(url, data, format="json")
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data["patient"] == patient.pk

    def test_create_consultation_missing_symptoms(self, api_client, patient):
        url = reverse("consultation-list")
        data = {"patient": patient.pk}
        response = api_client.post(url, data, format="json")
        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_list_consultations(self, api_client, consultation):
        url = reverse("consultation-list")
        response = api_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_filter_consultations_by_patient(self, api_client, patient, consultation):
        url = reverse("consultation-list") + f"?patient={patient.pk}"
        response = api_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        for item in response.data["results"]:
            assert item["patient"] == patient.pk

    def test_generate_summary(self, api_client, consultation):
        url = reverse('consultation-generate-summary', kwargs={'pk': consultation.pk})
        response = api_client.post(url, format='json')
        assert response.status_code == status.HTTP_200_OK
        assert response.data['ai_summary'] is not None
        assert len(response.data['ai_summary']) > 0

    def test_generate_summary_consultation_not_found(self, api_client):
        """Test generating summary for non-existent consultation returns 404."""
        url = reverse("consultation-generate-summary", kwargs={"pk": 99999})
        response = api_client.post(url, format="json")
        assert response.status_code == status.HTTP_404_NOT_FOUND
        assert response.data["detail"] == "Consultation not found."


@pytest.mark.django_db
class TestModels:
    def test_patient_str(self, patient):
        assert "John Doe" in str(patient)

    def test_consultation_str(self, consultation):
        assert "John Doe" in str(consultation)

    def test_consultation_ai_summary_default_null(self, patient):
        c = Consultation.objects.create(
            patient=patient,
            symptoms="Test symptoms here",
        )
        assert c.ai_summary is None
