import { Response } from 'express'
import { sendSuccess } from '../utils/apiResponse'
import { asyncHandler } from '../utils/asyncHandler'
import { recordAuditLog } from '../services/auditService'
import * as trialService from '../services/trialService'
import type { AuthenticatedRequest } from '../middleware/auth'

export const listTrials = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const result = await trialService.listTrials(req.query as never)
  return sendSuccess(res, result)
})

export const getTrial = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const trial = await trialService.getTrialById(req.params.id as string)
  return sendSuccess(res, { trial })
})

export const createTrial = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const trial = await trialService.createTrial(req.body)
  await recordAuditLog({
    userId: req.user?.id,
    action: 'CREATE',
    entityType: 'Trial',
    entityId: trial.id,
    ipAddress: req.ip,
  })
  return sendSuccess(res, { trial }, 'Trial created', 201)
})

export const updateTrial = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const trial = await trialService.updateTrial(req.params.id as string, req.body)
  await recordAuditLog({
    userId: req.user?.id,
    action: 'UPDATE',
    entityType: 'Trial',
    entityId: trial.id,
    ipAddress: req.ip,
  })
  return sendSuccess(res, { trial }, 'Trial updated')
})

export const archiveTrial = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const trial = await trialService.archiveTrial(req.params.id as string)
  await recordAuditLog({
    userId: req.user?.id,
    action: 'UPDATE',
    entityType: 'Trial',
    entityId: trial.id,
    metadata: { change: 'archived' },
    ipAddress: req.ip,
  })
  return sendSuccess(res, { trial }, 'Trial archived')
})
