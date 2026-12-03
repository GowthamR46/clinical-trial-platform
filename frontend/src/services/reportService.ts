import { api } from '@/lib/api'
import type { ApiResponse } from '@/types/auth'
import type { ReportsSummary } from '@/types/report'

export async function getReportsSummary(): Promise<ReportsSummary> {
  const { data } = await api.get<ApiResponse<ReportsSummary>>('/reports/summary')
  if (!data.success) throw new Error(data.message)
  return data.data
}
