import { Router } from 'express'
import { requireAuth, requireRole } from '../middleware/auth'
import * as reportController from '../controllers/reportController'

export const reportsRouter = Router()

reportsRouter.use(requireAuth, requireRole('ADMIN', 'TRIAL_MANAGER', 'INVESTIGATOR'))

reportsRouter.get('/summary', reportController.getSummary)
