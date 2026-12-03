import { Router } from 'express'
import { z } from 'zod'
import { requireAuth, requireRole } from '../middleware/auth'
import { validate } from '../middleware/validate'
import * as investigatorController from '../controllers/investigatorController'

const investigatorIdParamSchema = z.object({ id: z.string().min(1) })
const updateInvestigatorSchema = z.object({
  licenseNumber: z.string().trim().max(100).optional(),
  department: z.string().trim().max(100).optional(),
})

export const investigatorsRouter = Router()

investigatorsRouter.use(requireAuth)

investigatorsRouter.get('/', requireRole('ADMIN', 'TRIAL_MANAGER'), investigatorController.listInvestigators)
investigatorsRouter.get(
  '/:id',
  validate(investigatorIdParamSchema, 'params'),
  investigatorController.getInvestigator
)
investigatorsRouter.patch(
  '/:id',
  requireRole('ADMIN'),
  validate(investigatorIdParamSchema, 'params'),
  validate(updateInvestigatorSchema),
  investigatorController.updateInvestigator
)
