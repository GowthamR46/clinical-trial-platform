import { Router } from 'express'
import { requireAuth, requireRole } from '../middleware/auth'
import { validate } from '../middleware/validate'
import {
  createSiteSchema,
  updateSiteSchema,
  listSitesQuerySchema,
  siteIdParamSchema,
} from '../validators/siteValidators'
import * as siteController from '../controllers/siteController'

export const sitesRouter = Router()

sitesRouter.use(requireAuth)

sitesRouter.get('/', validate(listSitesQuerySchema, 'query'), siteController.listSites)
sitesRouter.get('/:id', validate(siteIdParamSchema, 'params'), siteController.getSite)

sitesRouter.post(
  '/',
  requireRole('ADMIN', 'TRIAL_MANAGER'),
  validate(createSiteSchema),
  siteController.createSite
)
sitesRouter.patch(
  '/:id',
  requireRole('ADMIN', 'TRIAL_MANAGER'),
  validate(siteIdParamSchema, 'params'),
  validate(updateSiteSchema),
  siteController.updateSite
)
