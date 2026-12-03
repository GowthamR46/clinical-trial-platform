import { Response } from 'express'
import { sendSuccess } from '../utils/apiResponse'
import { asyncHandler } from '../utils/asyncHandler'
import { AppError } from '../utils/AppError'
import { recordAuditLog } from '../services/auditService'
import * as ecrfService from '../services/ecrfService'
import type { AuthenticatedRequest } from '../middleware/auth'

export const listTemplates = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const templates = await ecrfService.listTemplates(req.query.trialId as string | undefined)
  return sendSuccess(res, { templates })
})

export const getTemplate = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const template = await ecrfService.getTemplateById(req.params.id as string)
  return sendSuccess(res, { template })
})

export const createTemplate = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const template = await ecrfService.createTemplate(req.body)
  await recordAuditLog({
    userId: req.user?.id,
    action: 'CREATE',
    entityType: 'ECRFTemplate',
    entityId: template.id,
    ipAddress: req.ip,
  })
  return sendSuccess(res, { template }, 'eCRF template created', 201)
})

export const listSubmissions = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const result = await ecrfService.listSubmissions(req.query as never)
  return sendSuccess(res, result)
})

export const getSubmission = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const submission = await ecrfService.getSubmissionById(req.params.id as string)
  return sendSuccess(res, { submission })
})

export const createSubmission = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const submission = await ecrfService.createSubmission(req.body)
  await recordAuditLog({
    userId: req.user?.id,
    action: 'CREATE',
    entityType: 'ECRFSubmission',
    entityId: submission.id,
    ipAddress: req.ip,
  })
  return sendSuccess(res, { submission }, 'eCRF submission started', 201)
})

export const saveResponses = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const submission = await ecrfService.saveResponses(req.params.id as string, req.body)
  await recordAuditLog({
    userId: req.user?.id,
    action: 'UPDATE',
    entityType: 'ECRFSubmission',
    entityId: submission!.id,
    metadata: { change: 'responses saved' },
    ipAddress: req.ip,
  })
  return sendSuccess(res, { submission }, 'Responses saved')
})

export const submitSubmission = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const submission = await ecrfService.submitSubmission(req.params.id as string)
  await recordAuditLog({
    userId: req.user?.id,
    action: 'SUBMIT',
    entityType: 'ECRFSubmission',
    entityId: submission.id,
    ipAddress: req.ip,
  })
  return sendSuccess(res, { submission }, 'eCRF submitted')
})

export const reviewSubmission = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) throw AppError.unauthorized()
  const submission = await ecrfService.reviewSubmission(req.params.id as string, req.user.id)
  await recordAuditLog({
    userId: req.user.id,
    action: 'APPROVE',
    entityType: 'ECRFSubmission',
    entityId: submission.id,
    ipAddress: req.ip,
  })
  return sendSuccess(res, { submission }, 'eCRF reviewed')
})
