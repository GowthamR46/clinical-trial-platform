export interface TrialEnrollmentRow {
  trialCode: string
  name: string
  status: string
  sites: number
  patients: number
}

export interface ReportsSummary {
  trialEnrollment: TrialEnrollmentRow[]
  visitStatusBreakdown: Record<string, number>
  ecrfStatusBreakdown: Record<string, number>
  documentStatusBreakdown: Record<string, number>
  questionnaireStatusBreakdown: Record<string, number>
  consentStatusBreakdown: Record<string, number>
}
