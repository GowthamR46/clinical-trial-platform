import { Response } from 'express'
import { sendSuccess } from '../utils/apiResponse'
import { asyncHandler } from '../utils/asyncHandler'
import { recordAuditLog } from '../services/auditService'
import * as visitService from '../services/visitService'
import type { AuthenticatedRequest } from '../middleware/auth'

export const listVisits = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const result = await visitService.listVisits(req.query as never)
  return sendSuccess(res, result)
})

export const getVisit = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const visit = await visitService.getVisitById(req.params.id as string)
  return sendSuccess(res, { visit })
})

export const createVisit = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const visit = await visitService.createVisit(req.body)
  await recordAuditLog({
    userId: req.user?.id,
    action: 'CREATE',
    entityType: 'Visit',
    entityId: visit.id,
    ipAddress: req.ip,
  })
  return sendSuccess(res, { visit }, 'Visit scheduled', 201)
})

export const updateVisit = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const visit = await visitService.updateVisit(req.params.id as string, req.body)
  await recordAuditLog({
    userId: req.user?.id,
    action: 'UPDATE',
    entityType: 'Visit',
    entityId: visit.id,
    ipAddress: req.ip,
  })
  return sendSuccess(res, { visit }, 'Visit updated')
})
