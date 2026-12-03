import { Router } from 'express'
import { requireAuth, requireRole } from '../middleware/auth'
import * as monitoringController from '../controllers/monitoringController'

export const monitoringRouter = Router()

monitoringRouter.use(requireAuth, requireRole('ADMIN', 'TRIAL_MANAGER', 'INVESTIGATOR'))

monitoringRouter.get('/summary', monitoringController.getSummary)
