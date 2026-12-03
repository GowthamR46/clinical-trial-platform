import { Router } from 'express'
import { requireAuth, requireRole } from '../middleware/auth'
import { validate } from '../middleware/validate'
import {
  startConsentSchema,
  signConsentSchema,
  trialPatientIdParamSchema,
} from '../validators/consentValidators'
import * as consentController from '../controllers/consentController'

export const econsentRouter = Router()

const STAFF = ['ADMIN', 'TRIAL_MANAGER', 'INVESTIGATOR'] as const

econsentRouter.use(requireAuth)

econsentRouter.get(
  '/:trialPatientId',
  validate(trialPatientIdParamSchema, 'params'),
  consentController.getConsent
)
econsentRouter.post(
  '/',
  requireRole(...STAFF),
  validate(startConsentSchema),
  consentController.startConsent
)
econsentRouter.post(
  '/:trialPatientId/sign',
  requireRole('PATIENT'),
  validate(trialPatientIdParamSchema, 'params'),
  validate(signConsentSchema),
  consentController.signConsent
)
econsentRouter.post(
  '/:trialPatientId/withdraw',
  validate(trialPatientIdParamSchema, 'params'),
  consentController.withdrawConsent
)
