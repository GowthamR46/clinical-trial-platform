export interface AiStatus {
  configured: boolean
}

export interface SummarizeDocumentResult {
  summary: string
  requiresHumanReview: boolean
}

export interface MissingDataSummaryResult {
  summary: string
  dataHealth: { percentage: number; totalRequiredFields: number; missingRequiredFields: number }
  issueCounts: { high: number; medium: number; low: number }
}

export interface AnalyticsAnswerResult {
  answer: string
}

export interface AiHistoryEntry {
  id: string
  type: 'DOCUMENT_SUMMARY' | 'MISSING_DATA' | 'ANALYTICS_QUERY'
  input: Record<string, unknown>
  createdAt: string
  response: { output: Record<string, unknown>; model: string | null } | null
}
