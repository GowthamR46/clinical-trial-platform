import { z } from 'zod'

export const summarizeDocumentSchema = z.object({
  documentId: z.string().min(1, 'Document id is required'),
})

export const analyticsQuestionSchema = z.object({
  question: z.string().trim().min(3, 'Please ask a question').max(500),
})
