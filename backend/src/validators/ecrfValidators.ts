import { z } from 'zod'

export const ECRF_FIELD_TYPES = ['TEXT', 'NUMBER', 'DATE', 'BOOLEAN', 'SELECT'] as const
export const ECRF_SUBMISSION_STATUSES = ['DRAFT', 'SUBMITTED', 'REVIEWED'] as const

export const createTemplateSchema = z.object({
  trialId: z.string().min(1, 'Trial id is required'),
  name: z.string().trim().min(1, 'Template name is required').max(200),
  description: z.string().trim().max(2000).optional(),
  fields: z
    .array(
      z.object({
        label: z.string().trim().min(1, 'Field label is required').max(200),
        fieldType: z.enum(ECRF_FIELD_TYPES),
        required: z.boolean().default(false),
        order: z.number().int().min(0).default(0),
      })
    )
    .min(1, 'At least one field is required'),
})

export const listTemplatesQuerySchema = z.object({
  trialId: z.string().optional(),
})

export const templateIdParamSchema = z.object({
  id: z.string().min(1, 'Template id is required'),
})

export const createSubmissionSchema = z.object({
  templateId: z.string().min(1, 'Template id is required'),
  visitId: z.string().min(1, 'Visit id is required'),
})

export const saveResponsesSchema = z.object({
  responses: z
    .array(
      z.object({
        fieldId: z.string().min(1),
        value: z.string().max(5000).nullable(),
      })
    )
    .min(1, 'At least one response is required'),
})

export const listSubmissionsQuerySchema = z.object({
  visitId: z.string().optional(),
  trialPatientId: z.string().optional(),
  status: z.enum(ECRF_SUBMISSION_STATUSES).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
})

export const submissionIdParamSchema = z.object({
  id: z.string().min(1, 'Submission id is required'),
})

export type CreateTemplateInput = z.infer<typeof createTemplateSchema>
export type CreateSubmissionInput = z.infer<typeof createSubmissionSchema>
export type SaveResponsesInput = z.infer<typeof saveResponsesSchema>
export type ListSubmissionsQuery = z.infer<typeof listSubmissionsQuerySchema>
