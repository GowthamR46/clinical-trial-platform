import { Router } from 'express'
import { requireAuth, requireRole } from '../middleware/auth'
import { validate } from '../middleware/validate'
import { summarizeDocumentSchema, analyticsQuestionSchema } from '../validators/aiValidators'
import * as aiController from '../controllers/aiController'

export const aiRouter = Router()

const STAFF = ['ADMIN', 'TRIAL_MANAGER', 'INVESTIGATOR'] as const

aiRouter.use(requireAuth, requireRole(...STAFF))

aiRouter.get('/status', aiController.getStatus)
aiRouter.get('/history', aiController.getHistory)
aiRouter.post('/summarize', validate(summarizeDocumentSchema), aiController.summarizeDocument)
aiRouter.post('/missing-data', aiController.summarizeMissingData)
aiRouter.post('/analytics', validate(analyticsQuestionSchema), aiController.askAnalytics)
