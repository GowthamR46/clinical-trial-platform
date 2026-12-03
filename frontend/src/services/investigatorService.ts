import { api } from '@/lib/api'
import type { ApiResponse } from '@/types/auth'
import type { Investigator } from '@/types/investigator'

export async function listInvestigators(): Promise<Investigator[]> {
  const { data } = await api.get<ApiResponse<{ investigators: Investigator[] }>>('/investigators')
  if (!data.success) throw new Error(data.message)
  return data.data.investigators
}
