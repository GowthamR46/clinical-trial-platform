import { api } from '@/lib/api'
import type { ApiResponse } from '@/types/auth'
import type { Site, ListSitesResult, CreateSitePayload } from '@/types/site'

export async function listSites(): Promise<ListSitesResult> {
  const { data } = await api.get<ApiResponse<ListSitesResult>>('/sites')
  if (!data.success) throw new Error(data.message)
  return data.data
}

export async function createSite(payload: CreateSitePayload): Promise<Site> {
  const { data } = await api.post<ApiResponse<{ site: Site }>>('/sites', payload)
  if (!data.success) throw new Error(data.message)
  return data.data.site
}
