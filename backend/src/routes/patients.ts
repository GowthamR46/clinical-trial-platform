import { Router } from 'express'
import { requireAuth, requireRole } from '../middleware/auth'
import { validate } from '../middleware/validate'
import {
  createPatientSchema,
  enrollPatientSchema,
  updateEnrollmentSchema,
  listPatientsQuerySchema,
  patientIdParamSchema,
  enrollmentIdParamSchema,
} from '../validators/patientValidators'
import * as patientController from '../controllers/patientController'

export const patientsRouter = Router()

patientsRouter.use(requireAuth)

const STAFF = ['ADMIN', 'TRIAL_MANAGER', 'INVESTIGATOR'] as const

patientsRouter.get('/', requireRole(...STAFF), validate(listPatientsQuerySchema, 'query'), patientController.listPatients)
patientsRouter.get('/:id', requireRole(...STAFF), validate(patientIdParamSchema, 'params'), patientController.getPatient)

patientsRouter.post(
  '/',
  requireRole(...STAFF),
  validate(createPatientSchema),
  patientController.createPatient
)

patientsRouter.post(
  '/:id/enroll',
  requireRole(...STAFF),
  validate(patientIdParamSchema, 'params'),
  validate(enrollPatientSchema),
  patientController.enrollPatient
)

patientsRouter.patch(
  '/enrollments/:trialPatientId',
  requireRole(...STAFF),
  validate(enrollmentIdParamSchema, 'params'),
  validate(updateEnrollmentSchema),
  patientController.updateEnrollment
)
