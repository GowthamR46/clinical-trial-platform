export type TrialPhase = 'PHASE_1' | 'PHASE_2' | 'PHASE_3' | 'PHASE_4'
export type TrialStatus = 'PLANNED' | 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'ARCHIVED'

export interface Trial {
  id: string
  trialCode: string
  name: string
  description: string | null
  sponsor: string
  phase: TrialPhase
  status: TrialStatus
  startDate: string | null
  endDate: string | null
  createdAt: string
  updatedAt: string
  trialManager: { id: string; firstName: string; lastName: string; email: string } | null
  _count: { sites: number; patients: number }
}

export interface TrialDetail extends Trial {
  sites: Array<{
    id: string
    siteCode: string
    name: string
    location: string
    status: string
    investigator: { user: { firstName: string; lastName: string; email: string } } | null
    _count: { trialPatients: number }
  }>
}

export interface ListTrialsResult {
  trials: Trial[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface CreateTrialPayload {
  name: string
  sponsor: string
  phase: TrialPhase
  description?: string
}

export const TRIAL_PHASE_LABELS: Record<TrialPhase, string> = {
  PHASE_1: 'Phase 1',
  PHASE_2: 'Phase 2',
  PHASE_3: 'Phase 3',
  PHASE_4: 'Phase 4',
}

export const TRIAL_STATUS_LABELS: Record<TrialStatus, string> = {
  PLANNED: 'Planned',
  ACTIVE: 'Active',
  PAUSED: 'Paused',
  COMPLETED: 'Completed',
  ARCHIVED: 'Archived',
}
