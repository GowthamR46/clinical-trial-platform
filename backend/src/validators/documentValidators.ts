import { z } from 'zod'

export const DOCUMENT_CATEGORIES = [
  'PROTOCOL',
  'CONSENT',
  'SITE_DOCUMENTS',
  'INVESTIGATOR_DOCUMENTS',
  'TRAINING',
  'REPORTS',
  'OTHER',
] as const

export const DOCUMENT_STATUSES = ['DRAFT', 'PENDING_REVIEW', 'APPROVED', 'ARCHIVED'] as const

export const uploadDocumentSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
  category: z.enum(DOCUMENT_CATEGORIES),
  trialId: z.string().min(1).optional(),
  siteId: z.string().min(1).optional(),
})

export const listDocumentsQuerySchema = z.object({
  category: z.enum(DOCUMENT_CATEGORIES).optional(),
  trialId: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
})

export const documentIdParamSchema = z.object({
  id: z.string().min(1, 'Document id is required'),
})

export const updateDocumentStatusSchema = z.object({
  status: z.enum(DOCUMENT_STATUSES),
})

export type UploadDocumentInput = z.infer<typeof uploadDocumentSchema>
