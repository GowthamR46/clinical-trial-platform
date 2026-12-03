import { api } from '@/lib/api'
import type { ApiResponse } from '@/types/auth'
import type { TrialDocument, ListDocumentsResult, DocumentCategory, DocumentStatus } from '@/types/document'

export async function listDocuments(): Promise<ListDocumentsResult> {
  const { data } = await api.get<ApiResponse<ListDocumentsResult>>('/documents')
  if (!data.success) throw new Error(data.message)
  return data.data
}

export async function uploadDocument(payload: {
  title: string
  category: DocumentCategory
  trialId?: string
  file: File
}): Promise<TrialDocument> {
  const formData = new FormData()
  formData.append('title', payload.title)
  formData.append('category', payload.category)
  if (payload.trialId) formData.append('trialId', payload.trialId)
  formData.append('file', payload.file)

  const { data } = await api.post<ApiResponse<{ document: TrialDocument }>>('/documents', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  if (!data.success) throw new Error(data.message)
  return data.data.document
}

export async function updateDocumentStatus(id: string, status: DocumentStatus): Promise<TrialDocument> {
  const { data } = await api.patch<ApiResponse<{ document: TrialDocument }>>(
    `/documents/${id}/status`,
    { status }
  )
  if (!data.success) throw new Error(data.message)
  return data.data.document
}

export async function downloadDocument(id: string, fileName: string): Promise<void> {
  const response = await api.get(`/documents/${id}/download`, { responseType: 'blob' })
  const url = window.URL.createObjectURL(new Blob([response.data]))
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', fileName)
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.URL.revokeObjectURL(url)
}

export async function deleteDocument(id: string): Promise<void> {
  const { data } = await api.delete<ApiResponse<null>>(`/documents/${id}`)
  if (!data.success) throw new Error(data.message)
}
