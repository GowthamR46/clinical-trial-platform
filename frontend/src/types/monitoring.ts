export interface SiteHealth {
  siteCode: string
  name: string
  trialCode: string
  status: string
  patients: number
  visitsCompleted: number
  visitsTotal: number
  completionRate: number | null
}

export type IssueType = 'MISSING_REQUIRED_FIELD' | 'OVERDUE_QUESTIONNAIRE' | 'PENDING_CONSENT' | 'MISSED_VISIT'
export type IssuePriority = 'HIGH' | 'MEDIUM' | 'LOW'

export interface MissingDataIssue {
  type: IssueType
  priority: IssuePriority
  description: string
  entityType: string
  entityId: string
}

export interface MonitoringSummary {
  siteHealth: SiteHealth[]
  dataHealth: {
    percentage: number
    totalRequiredFields: number
    missingRequiredFields: number
  }
  issues: MissingDataIssue[]
  issueCounts: { high: number; medium: number; low: number }
}
