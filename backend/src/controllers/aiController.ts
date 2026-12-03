import { Response } from 'express'
import { sendSuccess } from '../utils/apiResponse'
import { asyncHandler } from '../utils/asyncHandler'
import { AppError } from '../utils/AppError'
import { recordAuditLog } from '../services/auditService'
import { isAiConfigured } from '../ai/aiClient'
import * as aiService from '../services/aiService'
import type { AuthenticatedRequest } from '../middleware/auth'

export const getStatus = asyncHandler(async (_req: AuthenticatedRequest, res: Response) => {
  return sendSuccess(res, { configured: isAiConfigured() })
})

export const summarizeDocument = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) throw AppError.unauthorized()
  const result = await aiService.summarizeDocument(req.body.documentId, req.user.id)
  await recordAuditLog({
    userId: req.user.id,
    action: 'SUBMIT',
    entityType: 'AIRequest',
    entityId: req.body.documentId,
    metadata: { aiType: 'DOCUMENT_SUMMARY' },
    ipAddress: req.ip,
  })
  return sendSuccess(res, result)
})

export const summarizeMissingData = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) throw AppError.unauthorized()
  const result = await aiService.summarizeMissingData(req.user.id)
  return sendSuccess(res, result)
})

export const askAnalytics = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) throw AppError.unauthorized()
  const result = await aiService.answerAnalyticsQuestion(req.body.question, req.user.id)
  await recordAuditLog({
    userId: req.user.id,
    action: 'SUBMIT',
    entityType: 'AIRequest',
    entityId: req.user.id,
    metadata: { aiType: 'ANALYTICS_QUERY' },
    ipAddress: req.ip,
  })
  return sendSuccess(res, result)
})

export const getHistory = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) throw AppError.unauthorized()
  const history = await aiService.getAiHistory(req.user.id)
  return sendSuccess(res, { history })
})
