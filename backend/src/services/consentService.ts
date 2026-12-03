import { prisma } from '../lib/prisma'
import { AppError } from '../utils/AppError'
import type { StartConsentInput, SignConsentInput } from '../validators/consentValidators'

const CONSENT_NOTICE =
  'This eConsent workflow is an educational prototype and is not a legally or regulatorily certified consent process.'

async function assertOwnsEnrollment(trialPatientId: string, patientUserId: string) {
  const trialPatient = await prisma.trialPatient.findUnique({
    where: { id: trialPatientId },
    include: { patient: true },
  })
  if (!trialPatient) {
    throw AppError.notFound('Enrollment not found')
  }
  if (trialPatient.patient.userId !== patientUserId) {
    throw AppError.forbidden('You do not have access to this enrollment')
  }
  return trialPatient
}

export async function getConsent(trialPatientId: string) {
  const consent = await prisma.consent.findUnique({ where: { trialPatientId } })
  if (!consent) {
    throw AppError.notFound('No consent record exists for this enrollment yet')
  }
  return { ...consent, notice: CONSENT_NOTICE }
}

export async function startConsent(input: StartConsentInput) {
  const trialPatient = await prisma.trialPatient.findUnique({ where: { id: input.trialPatientId } })
  if (!trialPatient) {
    throw AppError.badRequest('The specified enrollment does not exist')
  }

  const existing = await prisma.consent.findUnique({ where: { trialPatientId: input.trialPatientId } })
  if (existing) {
    throw AppError.conflict('A consent record already exists for this enrollment')
  }

  const consent = await prisma.consent.create({
    data: {
      trialPatientId: input.trialPatientId,
      documentVersion: input.documentVersion,
      status: 'IN_PROGRESS',
    },
  })

  return { ...consent, notice: CONSENT_NOTICE }
}

export async function signConsent(trialPatientId: string, patientUserId: string, input: SignConsentInput) {
  await assertOwnsEnrollment(trialPatientId, patientUserId)

  const consent = await prisma.consent.findUnique({ where: { trialPatientId } })
  if (!consent) {
    throw AppError.notFound('No consent record exists for this enrollment yet')
  }
  if (consent.status === 'SIGNED') {
    throw AppError.conflict('This consent has already been signed')
  }
  if (consent.status === 'WITHDRAWN') {
    throw AppError.badRequest('This consent has been withdrawn and cannot be signed')
  }

  const updated = await prisma.consent.update({
    where: { trialPatientId },
    data: {
      status: 'SIGNED',
      consentedAt: new Date(),
      understandingScore: input.understandingScore,
    },
  })

  return { ...updated, notice: CONSENT_NOTICE }
}

export async function withdrawConsent(trialPatientId: string) {
  const consent = await prisma.consent.findUnique({ where: { trialPatientId } })
  if (!consent) {
    throw AppError.notFound('No consent record exists for this enrollment yet')
  }

  const updated = await prisma.consent.update({
    where: { trialPatientId },
    data: { status: 'WITHDRAWN', withdrawnAt: new Date() },
  })

  return { ...updated, notice: CONSENT_NOTICE }
}
