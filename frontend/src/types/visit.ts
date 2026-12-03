export type VisitStatus = 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'MISSED' | 'CANCELLED'

export interface Visit {
  id: string
  name: string
  scheduledDate: string
  actualDate: string | null
  status: VisitStatus
  notes: string | null
  trialPatient: {
    id: string
    patient: { id: string; participantId: string }
    trial: { id: string; trialCode: string; name: string }
    site: { id: string; siteCode: string; name: string }
  }
}

export interface ListVisitsResult {
  visits: Visit[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface CreateVisitPayload {
  trialPatientId: string
  name: string
  scheduledDate: string
}

export const VISIT_STATUS_LABELS: Record<VisitStatus, string> = {
  SCHEDULED: 'Scheduled',
  IN_PROGRESS: 'In progress',
  COMPLETED: 'Completed',
  MISSED: 'Missed',
  CANCELLED: 'Cancelled',
}
