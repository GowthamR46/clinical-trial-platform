import { api } from '@/lib/api'
import type { ApiResponse } from '@/types/auth'
import type { Visit, ListVisitsResult, CreateVisitPayload } from '@/types/visit'

export async function listVisits(): Promise<ListVisitsResult> {
  const { data } = await api.get<ApiResponse<ListVisitsResult>>('/visits')
  if (!data.success) throw new Error(data.message)
  return data.data
}

export async function createVisit(payload: CreateVisitPayload): Promise<Visit> {
  const { data } = await api.post<ApiResponse<{ visit: Visit }>>('/visits', payload)
  if (!data.success) throw new Error(data.message)
  return data.data.visit
}
