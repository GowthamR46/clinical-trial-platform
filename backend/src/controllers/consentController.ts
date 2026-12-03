import { Response } from 'express'
import { sendSuccess } from '../utils/apiResponse'
import { asyncHandler } from '../utils/asyncHandler'
import { AppError } from '../utils/AppError'
import { recordAuditLog } from '../services/auditService'
import { prisma } from '../lib/prisma'
import * as consentService from '../services/consentService'
import { getPatientProfileByUserId } from '../services/patientService'
import type { AuthenticatedRequest } from '../middleware/auth'

export const getConsent = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (req.user?.role === 'PATIENT') {
    const patient = await getPatientProfileByUserId(req.user.id)
    const trialPatient = await prisma.trialPatient.findUnique({
      where: { id: req.params.trialPatientId as string },
    })
    if (!trialPatient || trialPatient.patientId !== patient.id) {
      throw AppError.forbidden('You do not have access to this enrollment')
    }
  }
  const consent = await consentService.getConsent(req.params.trialPatientId as string)
  return sendSuccess(res, { consent })
})

export const startConsent = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const consent = await consentService.startConsent(req.body)
  await recordAuditLog({
    userId: req.user?.id,
    action: 'CREATE',
    entityType: 'Consent',
    entityId: req.body.trialPatientId,
    ipAddress: req.ip,
  })
  return sendSuccess(res, { consent }, 'Consent workflow started', 201)
})

export const signConsent = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) throw AppError.unauthorized()
  const consent = await consentService.signConsent(
    req.params.trialPatientId as string,
    req.user.id,
    req.body
  )
  await recordAuditLog({
    userId: req.user.id,
    action: 'SUBMIT',
    entityType: 'Consent',
    entityId: req.params.trialPatientId as string,
    ipAddress: req.ip,
  })
  return sendSuccess(res, { consent }, 'Consent signed')
})

export const withdrawConsent = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const consent = await consentService.withdrawConsent(req.params.trialPatientId as string)
  await recordAuditLog({
    userId: req.user?.id,
    action: 'UPDATE',
    entityType: 'Consent',
    entityId: req.params.trialPatientId as string,
    metadata: { change: 'withdrawn' },
    ipAddress: req.ip,
  })
  return sendSuccess(res, { consent }, 'Consent withdrawn')
})
