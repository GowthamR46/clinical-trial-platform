import { prisma } from '../lib/prisma'
import { AppError } from '../utils/AppError'

const INVESTIGATOR_INCLUDE = {
  user: { select: { id: true, firstName: true, lastName: true, email: true, isActive: true } },
  sites: {
    select: { id: true, siteCode: true, name: true, status: true, trial: { select: { id: true, trialCode: true, name: true } } },
  },
  _count: { select: { trialPatients: true } },
} as const

export async function listInvestigators() {
  return prisma.investigator.findMany({
    include: INVESTIGATOR_INCLUDE,
    orderBy: { createdAt: 'desc' },
  })
}

export async function getInvestigatorById(id: string) {
  const investigator = await prisma.investigator.findUnique({
    where: { id },
    include: INVESTIGATOR_INCLUDE,
  })
  if (!investigator) {
    throw AppError.notFound('Investigator not found')
  }

  // Dashboard summary (spec section 11). Visit/eCRF-derived fields arrive in Phase 4.
  const assignedTrialIds = new Set(investigator.sites.map((s: { trial: { id: string } }) => s.trial.id))

  return {
    ...investigator,
    dashboard: {
      assignedTrialsCount: assignedTrialIds.size,
      assignedSitesCount: investigator.sites.length,
      assignedPatientsCount: investigator._count.trialPatients,
      todaysVisits: null, // Phase 4
      pendingEcrfs: null, // Phase 4
      missingData: null, // Phase 6
    },
  }
}

export async function updateInvestigator(
  id: string,
  input: { licenseNumber?: string; department?: string }
) {
  const existing = await prisma.investigator.findUnique({ where: { id } })
  if (!existing) {
    throw AppError.notFound('Investigator not found')
  }

  return prisma.investigator.update({
    where: { id },
    data: input,
    include: INVESTIGATOR_INCLUDE,
  })
}
