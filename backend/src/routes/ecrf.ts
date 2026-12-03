import { Router } from 'express'
import { requireAuth, requireRole } from '../middleware/auth'
import { validate } from '../middleware/validate'
import {
  createTemplateSchema,
  listTemplatesQuerySchema,
  templateIdParamSchema,
  createSubmissionSchema,
  saveResponsesSchema,
  listSubmissionsQuerySchema,
  submissionIdParamSchema,
} from '../validators/ecrfValidators'
import * as ecrfController from '../controllers/ecrfController'

export const ecrfRouter = Router()

const STAFF = ['ADMIN', 'TRIAL_MANAGER', 'INVESTIGATOR'] as const

ecrfRouter.use(requireAuth, requireRole(...STAFF))

ecrfRouter.get('/templates', validate(listTemplatesQuerySchema, 'query'), ecrfController.listTemplates)
ecrfRouter.get('/templates/:id', validate(templateIdParamSchema, 'params'), ecrfController.getTemplate)
ecrfRouter.post(
  '/templates',
  requireRole('ADMIN', 'TRIAL_MANAGER'),
  validate(createTemplateSchema),
  ecrfController.createTemplate
)

ecrfRouter.get('/submissions', validate(listSubmissionsQuerySchema, 'query'), ecrfController.listSubmissions)
ecrfRouter.get(
  '/submissions/:id',
  validate(submissionIdParamSchema, 'params'),
  ecrfController.getSubmission
)
ecrfRouter.post('/submissions', validate(createSubmissionSchema), ecrfController.createSubmission)
ecrfRouter.patch(
  '/submissions/:id/responses',
  validate(submissionIdParamSchema, 'params'),
  validate(saveResponsesSchema),
  ecrfController.saveResponses
)
ecrfRouter.post(
  '/submissions/:id/submit',
  validate(submissionIdParamSchema, 'params'),
  ecrfController.submitSubmission
)
ecrfRouter.post(
  '/submissions/:id/review',
  requireRole('ADMIN', 'TRIAL_MANAGER'),
  validate(submissionIdParamSchema, 'params'),
  ecrfController.reviewSubmission
)
