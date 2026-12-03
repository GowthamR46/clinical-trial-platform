import { Router } from 'express'
import { requireAuth, requireRole } from '../middleware/auth'
import { validate } from '../middleware/validate'
import {
  createTrialSchema,
  updateTrialSchema,
  listTrialsQuerySchema,
  trialIdParamSchema,
} from '../validators/trialValidators'
import * as trialController from '../controllers/trialController'

export const trialsRouter = Router()

trialsRouter.use(requireAuth)

trialsRouter.get('/', validate(listTrialsQuerySchema, 'query'), trialController.listTrials)
trialsRouter.get('/:id', validate(trialIdParamSchema, 'params'), trialController.getTrial)

trialsRouter.post(
  '/',
  requireRole('ADMIN', 'TRIAL_MANAGER'),
  validate(createTrialSchema),
  trialController.createTrial
)
trialsRouter.patch(
  '/:id',
  requireRole('ADMIN', 'TRIAL_MANAGER'),
  validate(trialIdParamSchema, 'params'),
  validate(updateTrialSchema),
  trialController.updateTrial
)
trialsRouter.post(
  '/:id/archive',
  requireRole('ADMIN'),
  validate(trialIdParamSchema, 'params'),
  trialController.archiveTrial
)
