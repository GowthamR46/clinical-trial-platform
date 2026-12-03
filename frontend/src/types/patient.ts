export interface PatientEnrollment {
  id: string
  status: 'ENROLLED' | 'WITHDRAWN' | 'COMPLETED'
  trial: { id: string; trialCode: string; name: string }
  site: { id: string; siteCode: string; name: string }
  investigator: { user: { firstName: string; lastName: string } }
}

export interface Patient {
  id: string
  participantId: string
  user: { id: string; firstName: string; lastName: string; email: string; isActive: boolean }
  trialEnrollments: PatientEnrollment[]
}

export interface ListPatientsResult {
  patients: Patient[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface CreatePatientPayload {
  firstName: string
  lastName: string
  email: string
  password: string
}

export interface EnrollPatientPayload {
  trialId: string
  siteId: string
  investigatorId: string
}
