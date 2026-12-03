import { z } from 'zod'

export const ENROLLMENT_STATUSES = ['ENROLLED', 'WITHDRAWN', 'COMPLETED'] as const

// Creates the patient's User + Patient profile. No demographic PII beyond
// what's needed for login — the generated participantId is the record's
// public identifier throughout the rest of the platform (spec section 11).
export const createPatientSchema = z.object({
  firstName: z.string().trim().min(1, 'First name is required').max(100),
  lastName: z.string().trim().min(1, 'Last name is required').max(100),
  email: z.string().trim().toLowerCase().email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain an uppercase letter')
    .regex(/[0-9]/, 'Password must contain a number'),
})

export const enrollPatientSchema = z.object({
  trialId: z.string().min(1, 'Trial id is required'),
  siteId: z.string().min(1, 'Site id is required'),
  investigatorId: z.string().min(1, 'Investigator id is required'),
})

export const updateEnrollmentSchema = z.object({
  status: z.enum(ENROLLMENT_STATUSES),
})

export const listPatientsQuerySchema = z.object({
  search: z.string().trim().optional(),
  trialId: z.string().optional(),
  siteId: z.string().optional(),
  investigatorId: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
})

export const patientIdParamSchema = z.object({
  id: z.string().min(1, 'Patient id is required'),
})

export const enrollmentIdParamSchema = z.object({
  trialPatientId: z.string().min(1, 'Enrollment id is required'),
})

export type CreatePatientInput = z.infer<typeof createPatientSchema>
export type EnrollPatientInput = z.infer<typeof enrollPatientSchema>
export type UpdateEnrollmentInput = z.infer<typeof updateEnrollmentSchema>
export type ListPatientsQuery = z.infer<typeof listPatientsQuerySchema>
