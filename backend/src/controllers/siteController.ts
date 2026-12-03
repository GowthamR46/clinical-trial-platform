import { Response } from 'express'
import { sendSuccess } from '../utils/apiResponse'
import { asyncHandler } from '../utils/asyncHandler'
import { recordAuditLog } from '../services/auditService'
import * as siteService from '../services/siteService'
import type { AuthenticatedRequest } from '../middleware/auth'

export const listSites = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const result = await siteService.listSites(req.query as never)
  return sendSuccess(res, result)
})

export const getSite = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const site = await siteService.getSiteById(req.params.id as string)
  return sendSuccess(res, { site })
})

export const createSite = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const site = await siteService.createSite(req.body)
  await recordAuditLog({
    userId: req.user?.id,
    action: 'CREATE',
    entityType: 'Site',
    entityId: site.id,
    ipAddress: req.ip,
  })
  return sendSuccess(res, { site }, 'Site created', 201)
})

export const updateSite = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const site = await siteService.updateSite(req.params.id as string, req.body)
  await recordAuditLog({
    userId: req.user?.id,
    action: 'UPDATE',
    entityType: 'Site',
    entityId: site.id,
    ipAddress: req.ip,
  })
  return sendSuccess(res, { site }, 'Site updated')
})
