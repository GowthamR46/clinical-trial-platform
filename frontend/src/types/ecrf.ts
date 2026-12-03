export type ECRFFieldType = 'TEXT' | 'NUMBER' | 'DATE' | 'BOOLEAN' | 'SELECT'
export type ECRFSubmissionStatus = 'DRAFT' | 'SUBMITTED' | 'REVIEWED'

export interface ECRFField {
  id: string
  label: string
  fieldType: ECRFFieldType
  required: boolean
  order: number
}

export interface ECRFTemplate {
  id: string
  name: string
  description: string | null
  trial: { id: string; trialCode: string; name: string }
  fields: ECRFField[]
}

export interface ECRFResponse {
  id: string
  fieldId: string
  value: string | null
}

export interface ECRFSubmission {
  id: string
  status: ECRFSubmissionStatus
  submittedAt: string | null
  reviewedAt: string | null
  reviewedBy: { id: string; firstName: string; lastName: string } | null
  template: ECRFTemplate
  visit: { id: string; name: string; scheduledDate: string; status: string }
  trialPatient: { id: string; patient: { id: string; participantId: string } }
  responses: ECRFResponse[]
}

export interface CreateTemplatePayload {
  trialId: string
  name: string
  description?: string
  fields: Array<{ label: string; fieldType: ECRFFieldType; required: boolean; order: number }>
}

export const ECRF_STATUS_LABELS: Record<ECRFSubmissionStatus, string> = {
  DRAFT: 'Draft',
  SUBMITTED: 'Submitted',
  REVIEWED: 'Reviewed',
}
