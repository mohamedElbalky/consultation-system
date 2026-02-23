from django.db.models import Q

from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status

from .ai_service import generate_ai_summary
from .models import Patient, Consultation
from .serializers import PatientSerializer, ConsultationSerializer
from .utils import paginate
from . import schemas

# -------- Patient Views --------------
@schemas.patient_list_get
@schemas.patient_list_post
@api_view(['GET', 'POST'])
def patient_list(request):
    if request.method == 'GET':
        qs = Patient.objects.order_by("-created_at")

        search = request.query_params.get('search', '').strip()
        if search:
            qs = qs.filter(Q(full_name__icontains=search) | Q(email__icontains=search))

        return paginate(qs, request, PatientSerializer)

    if request.method == 'POST':
        serializer = PatientSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@schemas.patient_detail_get
@schemas.patient_detail_put
@schemas.patient_detail_patch
@schemas.patient_detail_delete
@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
def patient_detail(request, pk):
    try:
        patient = Patient.objects.get(pk=pk)
    except Patient.DoesNotExist:
        return Response({'detail': 'Patient not found.'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        return Response(PatientSerializer(patient).data)

    if request.method in ('PUT', 'PATCH'):
        serializer = PatientSerializer(patient, data=request.data, partial=request.method == 'PATCH')
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    patient.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


# ---------- Consultation Views -----------

@schemas.consultation_list_get
@schemas.consultation_list_post
@api_view(['GET', 'POST'])
def consultation_list(request):
    if request.method == 'GET':
        qs = Consultation.objects.select_related('patient').all().order_by("-created_at")

        patient_id = request.query_params.get('patient', '').strip()
        if patient_id:
            if not patient_id.isdigit():
                return Response(
                    {'detail': 'patient must be a valid integer ID.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            qs = qs.filter(patient_id=patient_id)

        search = request.query_params.get('search', '').strip()
        if search:
            qs = qs.filter(
                Q(symptoms__icontains=search) |
                Q(diagnosis__icontains=search) |
                Q(patient__full_name__icontains=search)
            )

        return paginate(qs, request, ConsultationSerializer)

    if request.method == 'POST':
        serializer = ConsultationSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@schemas.consultation_detail_get
@schemas.consultation_detail_put
@schemas.consultation_detail_patch
@schemas.consultation_detail_delete
@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
def consultation_detail(request, pk):
    try:
        consultation = Consultation.objects.select_related('patient').get(pk=pk)
    except Consultation.DoesNotExist:
        return Response({'detail': 'Consultation not found.'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        return Response(ConsultationSerializer(consultation).data)

    if request.method in ('PUT', 'PATCH'):
        serializer = ConsultationSerializer(consultation, data=request.data, partial=request.method == 'PATCH')
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    consultation.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


@schemas.consultation_generate_summary_schema
@api_view(['POST'])
def consultation_generate_summary(request, pk):

    try:
        consultation = Consultation.objects.select_related('patient').get(pk=pk)
    except Consultation.DoesNotExist:
        return Response({'detail': 'Consultation not found.'}, status=status.HTTP_404_NOT_FOUND)

    try:
        summary = generate_ai_summary(
            symptoms=consultation.symptoms,
            diagnosis=consultation.diagnosis,
        )
        consultation.ai_summary = summary
        consultation.save(update_fields=['ai_summary'])
        serializer = ConsultationSerializer(consultation)
        return Response(serializer.data, status=status.HTTP_200_OK)
    except Exception as exc:
        print(f"AI summary generation failed: {exc}")
        return Response({"detail": "AI summary generation failed."}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

