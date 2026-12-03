import { Router } from 'express'
import { requireAuth, requireRole } from '../middleware/auth'
import { validate } from '../middleware/validate'
import {
  createQuestionnaireSchema,
  assignQuestionnaireSchema,
  questionnaireIdParamSchema,
  listAssignmentsQuerySchema,
} from '../validators/questionnaireValidators'
import * as questionnaireController from '../controllers/questionnaireController'

export const questionnairesRouter = Router()

const STAFF = ['ADMIN', 'TRIAL_MANAGER', 'INVESTIGATOR'] as const

questionnairesRouter.use(requireAuth, requireRole(...STAFF))

questionnairesRouter.get('/', questionnaireController.listQuestionnaires)
questionnairesRouter.get(
  '/assignments',
  validate(listAssignmentsQuerySchema, 'query'),
  questionnaireController.listAssignments
)
questionnairesRouter.get(
  '/:id',
  validate(questionnaireIdParamSchema, 'params'),
  questionnaireController.getQuestionnaire
)
questionnairesRouter.post(
  '/',
  requireRole('ADMIN', 'TRIAL_MANAGER'),
  validate(createQuestionnaireSchema),
  questionnaireController.createQuestionnaire
)
questionnairesRouter.post(
  '/:id/assign',
  validate(questionnaireIdParamSchema, 'params'),
  validate(assignQuestionnaireSchema),
  questionnaireController.assignQuestionnaire
)
