import { Router } from 'express'
import { requireAuth, requireRole } from '../middleware/auth'
import { validate } from '../middleware/validate'
import {
  createVisitSchema,
  updateVisitSchema,
  listVisitsQuerySchema,
  visitIdParamSchema,
} from '../validators/visitValidators'
import * as visitController from '../controllers/visitController'

export const visitsRouter = Router()

const STAFF = ['ADMIN', 'TRIAL_MANAGER', 'INVESTIGATOR'] as const

visitsRouter.use(requireAuth)

visitsRouter.get('/', requireRole(...STAFF), validate(listVisitsQuerySchema, 'query'), visitController.listVisits)
visitsRouter.get('/:id', requireRole(...STAFF), validate(visitIdParamSchema, 'params'), visitController.getVisit)
visitsRouter.post('/', requireRole(...STAFF), validate(createVisitSchema), visitController.createVisit)
visitsRouter.patch(
  '/:id',
  requireRole(...STAFF),
  validate(visitIdParamSchema, 'params'),
  validate(updateVisitSchema),
  visitController.updateVisit
)
