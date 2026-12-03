import { Response } from 'express'
import { sendSuccess } from '../utils/apiResponse'
import { asyncHandler } from '../utils/asyncHandler'
import { AppError } from '../utils/AppError'
import { recordAuditLog } from '../services/auditService'
import * as documentService from '../services/documentService'
import type { AuthenticatedRequest } from '../middleware/auth'

export const listDocuments = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const result = await documentService.listDocuments(req.query as never)
  return sendSuccess(res, result)
})

export const getDocument = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const document = await documentService.getDocumentById(req.params.id as string)
  return sendSuccess(res, { document })
})

export const uploadDocument = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) throw AppError.unauthorized()
  if (!req.file) throw AppError.badRequest('A file is required')

  const document = await documentService.uploadDocument(req.body, req.file, req.user.id)
  await recordAuditLog({
    userId: req.user.id,
    action: 'UPLOAD',
    entityType: 'Document',
    entityId: document.id,
    ipAddress: req.ip,
  })
  return sendSuccess(res, { document }, 'Document uploaded', 201)
})

export const addDocumentVersion = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) throw AppError.unauthorized()
  if (!req.file) throw AppError.badRequest('A file is required')

  const document = await documentService.addDocumentVersion(
    req.params.id as string,
    req.file,
    req.user.id
  )
  await recordAuditLog({
    userId: req.user.id,
    action: 'UPLOAD',
    entityType: 'Document',
    entityId: document.id,
    metadata: { change: 'new version' },
    ipAddress: req.ip,
  })
  return sendSuccess(res, { document }, 'New version uploaded')
})

export const updateDocumentStatus = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const document = await documentService.updateDocumentStatus(req.params.id as string, req.body.status)
  await recordAuditLog({
    userId: req.user?.id,
    action: 'UPDATE',
    entityType: 'Document',
    entityId: document.id,
    metadata: { status: document.status },
    ipAddress: req.ip,
  })
  return sendSuccess(res, { document }, 'Document status updated')
})

export const downloadDocument = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { buffer, version } = await documentService.getDocumentFile(req.params.id as string)
  await recordAuditLog({
    userId: req.user?.id,
    action: 'DOWNLOAD',
    entityType: 'Document',
    entityId: req.params.id as string,
    ipAddress: req.ip,
  })
  res.setHeader('Content-Type', version.mimeType)
  res.setHeader('Content-Disposition', `attachment; filename="${version.fileName}"`)
  res.send(buffer)
})

export const deleteDocument = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  await documentService.deleteDocument(req.params.id as string)
  await recordAuditLog({
    userId: req.user?.id,
    action: 'DELETE',
    entityType: 'Document',
    entityId: req.params.id as string,
    ipAddress: req.ip,
  })
  return sendSuccess(res, null, 'Document deleted')
})
