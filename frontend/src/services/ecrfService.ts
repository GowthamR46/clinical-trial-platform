import { api } from '@/lib/api'
import type { ApiResponse } from '@/types/auth'
import type { ECRFTemplate, ECRFSubmission, CreateTemplatePayload } from '@/types/ecrf'

export async function listTemplates(): Promise<ECRFTemplate[]> {
  const { data } = await api.get<ApiResponse<{ templates: ECRFTemplate[] }>>('/ecrf/templates')
  if (!data.success) throw new Error(data.message)
  return data.data.templates
}

export async function createTemplate(payload: CreateTemplatePayload): Promise<ECRFTemplate> {
  const { data } = await api.post<ApiResponse<{ template: ECRFTemplate }>>(
    '/ecrf/templates',
    payload
  )
  if (!data.success) throw new Error(data.message)
  return data.data.template
}

export async function listSubmissions(): Promise<ECRFSubmission[]> {
  const { data } = await api.get<ApiResponse<{ submissions: ECRFSubmission[] }>>(
    '/ecrf/submissions'
  )
  if (!data.success) throw new Error(data.message)
  return data.data.submissions
}

export async function getSubmission(id: string): Promise<ECRFSubmission> {
  const { data } = await api.get<ApiResponse<{ submission: ECRFSubmission }>>(
    `/ecrf/submissions/${id}`
  )
  if (!data.success) throw new Error(data.message)
  return data.data.submission
}

export async function createSubmission(templateId: string, visitId: string): Promise<ECRFSubmission> {
  const { data } = await api.post<ApiResponse<{ submission: ECRFSubmission }>>(
    '/ecrf/submissions',
    { templateId, visitId }
  )
  if (!data.success) throw new Error(data.message)
  return data.data.submission
}

export async function saveResponses(
  submissionId: string,
  responses: Array<{ fieldId: string; value: string | null }>
): Promise<ECRFSubmission> {
  const { data } = await api.patch<ApiResponse<{ submission: ECRFSubmission }>>(
    `/ecrf/submissions/${submissionId}/responses`,
    { responses }
  )
  if (!data.success) throw new Error(data.message)
  return data.data.submission
}

export async function submitSubmission(submissionId: string): Promise<ECRFSubmission> {
  const { data } = await api.post<ApiResponse<{ submission: ECRFSubmission }>>(
    `/ecrf/submissions/${submissionId}/submit`
  )
  if (!data.success) throw new Error(data.message)
  return data.data.submission
}

export async function reviewSubmission(submissionId: string): Promise<ECRFSubmission> {
  const { data } = await api.post<ApiResponse<{ submission: ECRFSubmission }>>(
    `/ecrf/submissions/${submissionId}/review`
  )
  if (!data.success) throw new Error(data.message)
  return data.data.submission
}
