import { api } from '@/lib/api'
import type { ApiResponse } from '@/types/auth'
import type { MonitoringSummary } from '@/types/monitoring'

export async function getMonitoringSummary(): Promise<MonitoringSummary> {
  const { data } = await api.get<ApiResponse<MonitoringSummary>>('/monitoring/summary')
  if (!data.success) throw new Error(data.message)
  return data.data
}
