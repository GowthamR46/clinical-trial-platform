import { Router } from 'express'
import multer from 'multer'
import { requireAuth, requireRole } from '../middleware/auth'
import { validate } from '../middleware/validate'
import {
  uploadDocumentSchema,
  listDocumentsQuerySchema,
  documentIdParamSchema,
  updateDocumentStatusSchema,
} from '../validators/documentValidators'
import * as documentController from '../controllers/documentController'

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
})

export const documentsRouter = Router()

const STAFF = ['ADMIN', 'TRIAL_MANAGER', 'INVESTIGATOR'] as const

documentsRouter.use(requireAuth, requireRole(...STAFF))

documentsRouter.get('/', validate(listDocumentsQuerySchema, 'query'), documentController.listDocuments)
documentsRouter.get(
  '/:id',
  validate(documentIdParamSchema, 'params'),
  documentController.getDocument
)
documentsRouter.get(
  '/:id/download',
  validate(documentIdParamSchema, 'params'),
  documentController.downloadDocument
)

documentsRouter.post(
  '/',
  upload.single('file'),
  validate(uploadDocumentSchema),
  documentController.uploadDocument
)
documentsRouter.post(
  '/:id/versions',
  validate(documentIdParamSchema, 'params'),
  upload.single('file'),
  documentController.addDocumentVersion
)
documentsRouter.patch(
  '/:id/status',
  requireRole('ADMIN', 'TRIAL_MANAGER'),
  validate(documentIdParamSchema, 'params'),
  validate(updateDocumentStatusSchema),
  documentController.updateDocumentStatus
)
documentsRouter.delete(
  '/:id',
  requireRole('ADMIN', 'TRIAL_MANAGER'),
  validate(documentIdParamSchema, 'params'),
  documentController.deleteDocument
)
