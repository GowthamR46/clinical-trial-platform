import { Router } from 'express'
import { requireAuth, requireRole } from '../middleware/auth'
import { validate } from '../middleware/validate'
import { assignmentIdParamSchema, submitResponsesSchema } from '../validators/questionnaireValidators'
import * as ecoaController from '../controllers/ecoaController'

export const ecoaRouter = Router()

ecoaRouter.use(requireAuth, requireRole('PATIENT'))

ecoaRouter.get('/', ecoaController.listMyAssignments)
ecoaRouter.get(
  '/:assignmentId',
  validate(assignmentIdParamSchema, 'params'),
  ecoaController.getMyAssignment
)
ecoaRouter.post(
  '/:assignmentId/submit',
  validate(assignmentIdParamSchema, 'params'),
  validate(submitResponsesSchema),
  ecoaController.submitMyResponses
)
