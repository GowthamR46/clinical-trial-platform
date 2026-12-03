import { Response } from 'express'
import { sendSuccess } from '../utils/apiResponse'
import { asyncHandler } from '../utils/asyncHandler'
import { recordAuditLog } from '../services/auditService'
import * as patientService from '../services/patientService'
import type { AuthenticatedRequest } from '../middleware/auth'

export const listPatients = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const result = await patientService.listPatients(req.query as never)
  return sendSuccess(res, result)
})

export const getPatient = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const patient = await patientService.getPatientById(req.params.id as string)
  return sendSuccess(res, { patient })
})

export const createPatient = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const patient = await patientService.createPatient(req.body)
  await recordAuditLog({
    userId: req.user?.id,
    action: 'CREATE',
    entityType: 'Patient',
    entityId: patient.id,
    ipAddress: req.ip,
  })
  return sendSuccess(res, { patient }, 'Patient enrolled', 201)
})

export const enrollPatient = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const enrollment = await patientService.enrollPatientInTrial(req.params.id as string, req.body)
  await recordAuditLog({
    userId: req.user?.id,
    action: 'CREATE',
    entityType: 'TrialPatient',
    entityId: enrollment.id,
    ipAddress: req.ip,
  })
  return sendSuccess(res, { enrollment }, 'Patient enrolled in trial', 201)
})

export const updateEnrollment = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const enrollment = await patientService.updateEnrollmentStatus(
    req.params.trialPatientId as string,
    req.body
  )
  await recordAuditLog({
    userId: req.user?.id,
    action: 'UPDATE',
    entityType: 'TrialPatient',
    entityId: enrollment.id,
    metadata: { status: enrollment.status },
    ipAddress: req.ip,
  })
  return sendSuccess(res, { enrollment }, 'Enrollment updated')
})
