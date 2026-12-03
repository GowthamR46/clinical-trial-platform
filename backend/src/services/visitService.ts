import { prisma } from '../lib/prisma'
import { AppError } from '../utils/AppError'
import type { CreateVisitInput, UpdateVisitInput, ListVisitsQuery } from '../validators/visitValidators'

const VISIT_INCLUDE = {
  trialPatient: {
    include: {
      patient: { select: { id: true, participantId: true } },
      trial: { select: { id: true, trialCode: true, name: true } },
      site: { select: { id: true, siteCode: true, name: true } },
    },
  },
} as const

export async function listVisits(query: ListVisitsQuery) {
  const { trialPatientId, status, page, pageSize } = query

  const where = {
    ...(trialPatientId ? { trialPatientId } : {}),
    ...(status ? { status } : {}),
  }

  const [visits, total] = await Promise.all([
    prisma.visit.findMany({
      where,
      include: VISIT_INCLUDE,
      orderBy: { scheduledDate: 'asc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.visit.count({ where }),
  ])

  return { visits, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
}

export async function getVisitById(id: string) {
  const visit = await prisma.visit.findUnique({ where: { id }, include: VISIT_INCLUDE })
  if (!visit) {
    throw AppError.notFound('Visit not found')
  }
  return visit
}

export async function createVisit(input: CreateVisitInput) {
  const trialPatient = await prisma.trialPatient.findUnique({ where: { id: input.trialPatientId } })
  if (!trialPatient) {
    throw AppError.badRequest('The specified enrollment does not exist')
  }

  return prisma.visit.create({
    data: {
      trialPatientId: input.trialPatientId,
      name: input.name,
      scheduledDate: input.scheduledDate,
      notes: input.notes,
      status: 'SCHEDULED',
    },
    include: VISIT_INCLUDE,
  })
}

export async function updateVisit(id: string, input: UpdateVisitInput) {
  const existing = await prisma.visit.findUnique({ where: { id } })
  if (!existing) {
    throw AppError.notFound('Visit not found')
  }

  return prisma.visit.update({
    where: { id },
    data: input,
    include: VISIT_INCLUDE,
  })
}
