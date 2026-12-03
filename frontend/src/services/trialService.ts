import { api } from '@/lib/api'
import type { ApiResponse } from '@/types/auth'
import type { Trial, TrialDetail, ListTrialsResult, CreateTrialPayload } from '@/types/trial'

export async function listTrials(): Promise<ListTrialsResult> {
  const { data } = await api.get<ApiResponse<ListTrialsResult>>('/trials')
  if (!data.success) throw new Error(data.message)
  return data.data
}

export async function getTrial(id: string): Promise<TrialDetail> {
  const { data } = await api.get<ApiResponse<{ trial: TrialDetail }>>(`/trials/${id}`)
  if (!data.success) throw new Error(data.message)
  return data.data.trial
}

export async function createTrial(payload: CreateTrialPayload): Promise<Trial> {
  const { data } = await api.post<ApiResponse<{ trial: Trial }>>('/trials', payload)
  if (!data.success) throw new Error(data.message)
  return data.data.trial
}
