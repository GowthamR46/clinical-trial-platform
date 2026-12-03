import { z } from 'zod'

export const SITE_STATUSES = ['ACTIVE', 'INACTIVE', 'PENDING_ACTIVATION'] as const

export const createSiteSchema = z.object({
  trialId: z.string().min(1, 'Trial id is required'),
  name: z.string().trim().min(1, 'Site name is required').max(200),
  location: z.string().trim().min(1, 'Location is required').max(200),
  investigatorId: z.string().min(1).optional(),
})

export const updateSiteSchema = z.object({
  name: z.string().trim().min(1).max(200).optional(),
  location: z.string().trim().min(1).max(200).optional(),
  investigatorId: z.string().min(1).nullable().optional(),
  status: z.enum(SITE_STATUSES).optional(),
})

export const listSitesQuerySchema = z.object({
  trialId: z.string().optional(),
  status: z.enum(SITE_STATUSES).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
})

export const siteIdParamSchema = z.object({
  id: z.string().min(1, 'Site id is required'),
})

export type CreateSiteInput = z.infer<typeof createSiteSchema>
export type UpdateSiteInput = z.infer<typeof updateSiteSchema>
export type ListSitesQuery = z.infer<typeof listSitesQuerySchema>
