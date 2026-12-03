import { api } from '@/lib/api'
import type { ApiResponse } from '@/types/auth'
import type {
  Patient,
  ListPatientsResult,
  CreatePatientPayload,
  EnrollPatientPayload,
  PatientEnrollment,
} from '@/types/patient'

export async function listPatients(): Promise<ListPatientsResult> {
  const { data } = await api.get<ApiResponse<ListPatientsResult>>('/patients')
  if (!data.success) throw new Error(data.message)
  return data.data
}

export async function createPatient(payload: CreatePatientPayload): Promise<Patient> {
  const { data } = await api.post<ApiResponse<{ patient: Patient }>>('/patients', payload)
  if (!data.success) throw new Error(data.message)
  return data.data.patient
}

export async function enrollPatient(
  patientId: string,
  payload: EnrollPatientPayload
): Promise<PatientEnrollment> {
  const { data } = await api.post<ApiResponse<{ enrollment: PatientEnrollment }>>(
    `/patients/${patientId}/enroll`,
    payload
  )
  if (!data.success) throw new Error(data.message)
  return data.data.enrollment
}
