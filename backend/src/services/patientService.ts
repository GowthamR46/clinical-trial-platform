import bcrypt from 'bcryptjs'
import { prisma } from '../lib/prisma'
import { AppError } from '../utils/AppError'
import type {
  CreatePatientInput,
  EnrollPatientInput,
  UpdateEnrollmentInput,
  ListPatientsQuery,
} from '../validators/patientValidators'

const PATIENT_SUMMARY_INCLUDE = {
  user: { select: { id: true, firstName: true, lastName: true, email: true, isActive: true } },
  trialEnrollments: {
    include: {
      trial: { select: { id: true, trialCode: true, name: true } },
      site: { select: { id: true, siteCode: true, name: true } },
      investigator: {
        include: { user: { select: { firstName: true, lastName: true } } },
      },
    },
  },
} as const

async function generateParticipantId(): Promise<string> {
  const count = await prisma.patient.count()
  return `P-${1001 + count}`
}

export async function listPatients(query: ListPatientsQuery) {
  const { search, trialId, siteId, investigatorId, page, pageSize } = query

  const enrollmentFilter =
    trialId || siteId || investigatorId
      ? {
          some: {
            ...(trialId ? { trialId } : {}),
            ...(siteId ? { siteId } : {}),
            ...(investigatorId ? { investigatorId } : {}),
          },
        }
      : undefined

  const where = {
    ...(enrollmentFilter ? { trialEnrollments: enrollmentFilter } : {}),
    ...(search
      ? {
          OR: [
            { participantId: { contains: search, mode: 'insensitive' as const } },
            { user: { firstName: { contains: search, mode: 'insensitive' as const } } },
            { user: { lastName: { contains: search, mode: 'insensitive' as const } } },
          ],
        }
      : {}),
  }

  const [patients, total] = await Promise.all([
    prisma.patient.findMany({
      where,
      include: PATIENT_SUMMARY_INCLUDE,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.patient.count({ where }),
  ])

  return { patients, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
}

export async function getPatientById(id: string) {
  const patient = await prisma.patient.findUnique({
    where: { id },
    include: PATIENT_SUMMARY_INCLUDE,
  })
  if (!patient) {
    throw AppError.notFound('Patient not found')
  }
  return patient
}

export async function createPatient(input: CreatePatientInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } })
  if (existing) {
    throw AppError.conflict('An account with this email already exists')
  }

  const passwordHash = await bcrypt.hash(input.password, 12)
  const participantId = await generateParticipantId()

  return prisma.patient.create({
    data: {
      participantId,
      user: {
        create: {
          email: input.email,
          passwordHash,
          firstName: input.firstName,
          lastName: input.lastName,
          role: 'PATIENT',
        },
      },
    },
    include: PATIENT_SUMMARY_INCLUDE,
  })
}

export async function enrollPatientInTrial(patientId: string, input: EnrollPatientInput) {
  const [patient, trial, site, investigator] = await Promise.all([
    prisma.patient.findUnique({ where: { id: patientId } }),
    prisma.trial.findUnique({ where: { id: input.trialId } }),
    prisma.site.findUnique({ where: { id: input.siteId } }),
    prisma.investigator.findUnique({ where: { id: input.investigatorId } }),
  ])

  if (!patient) throw AppError.notFound('Patient not found')
  if (!trial) throw AppError.badRequest('The specified trial does not exist')
  if (!site || site.trialId !== trial.id) {
    throw AppError.badRequest('The specified site does not belong to this trial')
  }
  if (!investigator) throw AppError.badRequest('The specified investigator does not exist')

  const existingEnrollment = await prisma.trialPatient.findUnique({
    where: { trialId_patientId: { trialId: input.trialId, patientId } },
  })
  if (existingEnrollment) {
    throw AppError.conflict('This patient is already enrolled in this trial')
  }

  return prisma.trialPatient.create({
    data: {
      trialId: input.trialId,
      patientId,
      siteId: input.siteId,
      investigatorId: input.investigatorId,
      status: 'ENROLLED',
    },
    include: {
      trial: { select: { id: true, trialCode: true, name: true } },
      site: { select: { id: true, siteCode: true, name: true } },
    },
  })
}

export async function getPatientProfileByUserId(userId: string) {
  const patient = await prisma.patient.findUnique({ where: { userId } })
  if (!patient) {
    throw AppError.notFound('Patient profile not found for this account')
  }
  return patient
}

export async function updateEnrollmentStatus(trialPatientId: string, input: UpdateEnrollmentInput) {
  const enrollment = await prisma.trialPatient.findUnique({ where: { id: trialPatientId } })
  if (!enrollment) {
    throw AppError.notFound('Enrollment not found')
  }

  return prisma.trialPatient.update({
    where: { id: trialPatientId },
    data: {
      status: input.status,
      withdrawnAt: input.status === 'WITHDRAWN' ? new Date() : enrollment.withdrawnAt,
    },
  })
}
