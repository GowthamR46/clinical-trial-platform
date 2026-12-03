import { Response } from 'express'
import { sendSuccess } from '../utils/apiResponse'
import { asyncHandler } from '../utils/asyncHandler'
import { AppError } from '../utils/AppError'
import { recordAuditLog } from '../services/auditService'
import * as ecoaService from '../services/ecoaService'
import type { AuthenticatedRequest } from '../middleware/auth'

export const listMyAssignments = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) throw AppError.unauthorized()
  const assignments = await ecoaService.listMyAssignments(req.user.id)
  return sendSuccess(res, { assignments })
})

export const getMyAssignment = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) throw AppError.unauthorized()
  const assignment = await ecoaService.getMyAssignment(req.params.assignmentId as string, req.user.id)
  return sendSuccess(res, { assignment })
})

export const submitMyResponses = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) throw AppError.unauthorized()
  const assignment = await ecoaService.submitMyResponses(
    req.params.assignmentId as string,
    req.user.id,
    req.body
  )
  await recordAuditLog({
    userId: req.user.id,
    action: 'SUBMIT',
    entityType: 'QuestionnaireAssignment',
    entityId: assignment.id,
    ipAddress: req.ip,
  })
  return sendSuccess(res, { assignment }, 'Questionnaire submitted')
})
