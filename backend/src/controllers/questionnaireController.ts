import { Response } from 'express'
import { sendSuccess } from '../utils/apiResponse'
import { asyncHandler } from '../utils/asyncHandler'
import { recordAuditLog } from '../services/auditService'
import * as questionnaireService from '../services/questionnaireService'
import type { AuthenticatedRequest } from '../middleware/auth'

export const listQuestionnaires = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const questionnaires = await questionnaireService.listQuestionnaires(
    req.query.trialId as string | undefined
  )
  return sendSuccess(res, { questionnaires })
})

export const getQuestionnaire = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const questionnaire = await questionnaireService.getQuestionnaireById(req.params.id as string)
  return sendSuccess(res, { questionnaire })
})

export const createQuestionnaire = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const questionnaire = await questionnaireService.createQuestionnaire(req.body)
  await recordAuditLog({
    userId: req.user?.id,
    action: 'CREATE',
    entityType: 'Questionnaire',
    entityId: questionnaire.id,
    ipAddress: req.ip,
  })
  return sendSuccess(res, { questionnaire }, 'Questionnaire created', 201)
})

export const assignQuestionnaire = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const assignment = await questionnaireService.assignQuestionnaire(req.params.id as string, req.body)
  await recordAuditLog({
    userId: req.user?.id,
    action: 'CREATE',
    entityType: 'QuestionnaireAssignment',
    entityId: assignment.id,
    ipAddress: req.ip,
  })
  return sendSuccess(res, { assignment }, 'Questionnaire assigned', 201)
})

export const listAssignments = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const result = await questionnaireService.listAssignments(req.query as never)
  return sendSuccess(res, result)
})
