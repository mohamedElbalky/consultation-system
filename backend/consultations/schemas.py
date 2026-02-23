from drf_yasg import openapi
from drf_yasg.utils import swagger_auto_schema

from .serializers import PatientSerializer, ConsultationSerializer


# ------------ Reusable response schemas ------------

_404 = openapi.Response('Not found', schema=openapi.Schema(
    type=openapi.TYPE_OBJECT,
    properties={'detail': openapi.Schema(type=openapi.TYPE_STRING, example='Not found.')},
))

_400 = openapi.Response('Validation error', schema=openapi.Schema(
    type=openapi.TYPE_OBJECT,
    additional_properties=openapi.Schema(
        type=openapi.TYPE_ARRAY,
        items=openapi.Schema(type=openapi.TYPE_STRING),
    ),
))

_500 = openapi.Response('AI service error', schema=openapi.Schema(
    type=openapi.TYPE_OBJECT,
    properties={
        'error': openapi.Schema(type=openapi.TYPE_STRING),
        'detail': openapi.Schema(type=openapi.TYPE_STRING),
    },
))

# --------------- Reusable query parameters -----------------

_search_param = openapi.Parameter(
    'search', openapi.IN_QUERY,
    description='Search term (matches name / email / symptoms / diagnosis)',
    type=openapi.TYPE_STRING,
    required=False,
)

_page_param = openapi.Parameter(
    'page', openapi.IN_QUERY,
    description='Page number',
    type=openapi.TYPE_INTEGER,
    required=False,
)

_patient_filter_param = openapi.Parameter(
    'patient', openapi.IN_QUERY,
    description='Filter consultations by patient ID',
    type=openapi.TYPE_INTEGER,
    required=False,
)


# ----------------- Patient decorators -------------

patient_list_get = swagger_auto_schema(
    method='get',
    operation_summary='List patients',
    operation_description='Returns a paginated list of all patients. Supports search.',
    manual_parameters=[_search_param, _page_param],
    responses={200: PatientSerializer(many=True)},
    tags=['Patients'],
)

patient_list_post = swagger_auto_schema(
    method='post',
    operation_summary='Create a patient',
    operation_description='Register a new patient. Email must be unique.',
    request_body=PatientSerializer,
    responses={201: PatientSerializer, 400: _400},
    tags=['Patients'],
)

patient_detail_get = swagger_auto_schema(
    method='get',
    operation_summary='Retrieve a patient',
    responses={200: PatientSerializer, 404: _404},
    tags=['Patients'],
)

patient_detail_put = swagger_auto_schema(
    method='put',
    operation_summary='Full update a patient',
    request_body=PatientSerializer,
    responses={200: PatientSerializer, 400: _400, 404: _404},
    tags=['Patients'],
)

patient_detail_patch = swagger_auto_schema(
    method='patch',
    operation_summary='Partial update a patient',
    request_body=PatientSerializer,
    responses={200: PatientSerializer, 400: _400, 404: _404},
    tags=['Patients'],
)

patient_detail_delete = swagger_auto_schema(
    method='delete',
    operation_summary='Delete a patient',
    responses={204: 'No content', 404: _404},
    tags=['Patients'],
)


# ---------------- Consultation decorators -------------------

consultation_list_get = swagger_auto_schema(
    method='get',
    operation_summary='List consultations',
    operation_description='Returns a paginated list of consultations. Filter by patient ID or search results.',
    manual_parameters=[_patient_filter_param, _search_param, _page_param],
    responses={200: ConsultationSerializer(many=True), 400: _400},
    tags=['Consultations'],
)

consultation_list_post = swagger_auto_schema(
    method='post',
    operation_summary='Create a consultation',
    operation_description='Create a new consultation linked to an existing patient.',
    request_body=ConsultationSerializer,
    responses={201: ConsultationSerializer, 400: _400},
    tags=['Consultations'],
)

consultation_detail_get = swagger_auto_schema(
    method='get',
    operation_summary='Retrieve a consultation',
    responses={200: ConsultationSerializer, 404: _404},
    tags=['Consultations'],
)

consultation_detail_put = swagger_auto_schema(
    method='put',
    operation_summary='Full update a consultation',
    request_body=ConsultationSerializer,
    responses={200: ConsultationSerializer, 400: _400, 404: _404},
    tags=['Consultations'],
)

consultation_detail_patch = swagger_auto_schema(
    method='patch',
    operation_summary='Partial update a consultation',
    request_body=ConsultationSerializer,
    responses={200: ConsultationSerializer, 400: _400, 404: _404},
    tags=['Consultations'],
)

consultation_detail_delete = swagger_auto_schema(
    method='delete',
    operation_summary='Delete a consultation',
    responses={204: 'No content', 404: _404},
    tags=['Consultations'],
)

consultation_generate_summary_schema = swagger_auto_schema(
    method='post',
    operation_description="Generate an AI-powered summary for this consultation.",
    responses={
        200: ConsultationSerializer,
        404: _404,
        500: _500,
    },
)

