import { api } from '@/lib/api'
import type { ApiResponse } from '@/types/auth'
import type { ListAuditLogsResult } from '@/types/audit'

export async function listAuditLogs(): Promise<ListAuditLogsResult> {
  const { data } = await api.get<ApiResponse<ListAuditLogsResult>>('/audit')
  if (!data.success) throw new Error(data.message)
  return data.data
}
