export type DocumentCategory =
  | 'PROTOCOL'
  | 'CONSENT'
  | 'SITE_DOCUMENTS'
  | 'INVESTIGATOR_DOCUMENTS'
  | 'TRAINING'
  | 'REPORTS'
  | 'OTHER'

export type DocumentStatus = 'DRAFT' | 'PENDING_REVIEW' | 'APPROVED' | 'ARCHIVED'

export interface DocumentVersion {
  id: string
  versionNumber: number
  fileName: string
  mimeType: string
  fileSizeBytes: number
  createdAt: string
}

export interface TrialDocument {
  id: string
  title: string
  category: DocumentCategory
  status: DocumentStatus
  trial: { id: string; trialCode: string; name: string } | null
  site: { id: string; siteCode: string; name: string } | null
  uploadedBy: { id: string; firstName: string; lastName: string }
  currentVersion: DocumentVersion | null
  _count: { versions: number }
  createdAt: string
}

export interface ListDocumentsResult {
  documents: TrialDocument[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export const DOCUMENT_CATEGORY_LABELS: Record<DocumentCategory, string> = {
  PROTOCOL: 'Protocol',
  CONSENT: 'Consent',
  SITE_DOCUMENTS: 'Site Documents',
  INVESTIGATOR_DOCUMENTS: 'Investigator Documents',
  TRAINING: 'Training',
  REPORTS: 'Reports',
  OTHER: 'Other',
}

export const DOCUMENT_STATUS_LABELS: Record<DocumentStatus, string> = {
  DRAFT: 'Draft',
  PENDING_REVIEW: 'Pending Review',
  APPROVED: 'Approved',
  ARCHIVED: 'Archived',
}
