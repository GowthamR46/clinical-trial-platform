import { api } from '@/lib/api'
import type { ApiResponse } from '@/types/auth'
import type { Consent } from '@/types/consent'

export async function getConsent(trialPatientId: string): Promise<Consent> {
  const { data } = await api.get<ApiResponse<{ consent: Consent }>>(`/econsent/${trialPatientId}`)
  if (!data.success) throw new Error(data.message)
  return data.data.consent
}

export async function startConsent(trialPatientId: string, documentVersion: string): Promise<Consent> {
  const { data } = await api.post<ApiResponse<{ consent: Consent }>>('/econsent', {
    trialPatientId,
    documentVersion,
  })
  if (!data.success) throw new Error(data.message)
  return data.data.consent
}

export async function withdrawConsent(trialPatientId: string): Promise<Consent> {
  const { data } = await api.post<ApiResponse<{ consent: Consent }>>(
    `/econsent/${trialPatientId}/withdraw`
  )
  if (!data.success) throw new Error(data.message)
  return data.data.consent
}
