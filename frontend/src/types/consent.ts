export type ConsentStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'SIGNED' | 'WITHDRAWN'

export interface Consent {
  trialPatientId: string
  documentVersion: string
  status: ConsentStatus
  understandingScore: number | null
  consentedAt: string | null
  withdrawnAt: string | null
  notice: string
}

export const CONSENT_STATUS_LABELS: Record<ConsentStatus, string> = {
  NOT_STARTED: 'Not started',
  IN_PROGRESS: 'In progress',
  SIGNED: 'Signed',
  WITHDRAWN: 'Withdrawn',
}
