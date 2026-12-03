import { api } from '@/lib/api'
import type { ApiResponse } from '@/types/auth'
import type {
  AiStatus,
  SummarizeDocumentResult,
  MissingDataSummaryResult,
  AnalyticsAnswerResult,
  AiHistoryEntry,
} from '@/types/ai'

export async function getAiStatus(): Promise<AiStatus> {
  const { data } = await api.get<ApiResponse<AiStatus>>('/ai/status')
  if (!data.success) throw new Error(data.message)
  return data.data
}

export async function summarizeDocument(documentId: string): Promise<SummarizeDocumentResult> {
  const { data } = await api.post<ApiResponse<SummarizeDocumentResult>>('/ai/summarize', {
    documentId,
  })
  if (!data.success) throw new Error(data.message)
  return data.data
}

export async function summarizeMissingData(): Promise<MissingDataSummaryResult> {
  const { data } = await api.post<ApiResponse<MissingDataSummaryResult>>('/ai/missing-data')
  if (!data.success) throw new Error(data.message)
  return data.data
}

export async function askAnalytics(question: string): Promise<AnalyticsAnswerResult> {
  const { data } = await api.post<ApiResponse<AnalyticsAnswerResult>>('/ai/analytics', { question })
  if (!data.success) throw new Error(data.message)
  return data.data
}

export async function getAiHistory(): Promise<AiHistoryEntry[]> {
  const { data } = await api.get<ApiResponse<{ history: AiHistoryEntry[] }>>('/ai/history')
  if (!data.success) throw new Error(data.message)
  return data.data.history
}
