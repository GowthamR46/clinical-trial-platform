import { z } from 'zod'

export const startConsentSchema = z.object({
  trialPatientId: z.string().min(1, 'Enrollment id is required'),
  documentVersion: z.string().trim().min(1, 'Document version is required').max(50),
})

export const signConsentSchema = z.object({
  understandingScore: z.number().int().min(0).max(100).optional(),
})

export const trialPatientIdParamSchema = z.object({
  trialPatientId: z.string().min(1, 'Enrollment id is required'),
})

export type StartConsentInput = z.infer<typeof startConsentSchema>
export type SignConsentInput = z.infer<typeof signConsentSchema>
