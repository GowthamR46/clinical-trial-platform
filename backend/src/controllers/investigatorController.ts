import { Response } from 'express'
import { sendSuccess } from '../utils/apiResponse'
import { asyncHandler } from '../utils/asyncHandler'
import { recordAuditLog } from '../services/auditService'
import * as investigatorService from '../services/investigatorService'
import type { AuthenticatedRequest } from '../middleware/auth'

export const listInvestigators = asyncHandler(async (_req: AuthenticatedRequest, res: Response) => {
  const investigators = await investigatorService.listInvestigators()
  return sendSuccess(res, { investigators })
})

export const getInvestigator = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const investigator = await investigatorService.getInvestigatorById(req.params.id as string)
  return sendSuccess(res, { investigator })
})

export const updateInvestigator = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const investigator = await investigatorService.updateInvestigator(req.params.id as string, req.body)
  await recordAuditLog({
    userId: req.user?.id,
    action: 'UPDATE',
    entityType: 'Investigator',
    entityId: investigator.id,
    ipAddress: req.ip,
  })
  return sendSuccess(res, { investigator }, 'Investigator updated')
})
