import { prisma } from '../lib/prisma'
import { AppError } from '../utils/AppError'
import type { CreateTrialInput, UpdateTrialInput, ListTrialsQuery } from '../validators/trialValidators'

const TRIAL_INCLUDE = {
  trialManager: { select: { id: true, firstName: true, lastName: true, email: true } },
  _count: { select: { sites: true, patients: true } },
} as const

async function generateTrialCode(): Promise<string> {
  const count = await prisma.trial.count()
  return `CT-${String(count + 1).padStart(3, '0')}`
}

export async function listTrials(query: ListTrialsQuery) {
  const { search, status, phase, page, pageSize } = query

  const where = {
    ...(status ? { status } : {}),
    ...(phase ? { phase } : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' as const } },
            { trialCode: { contains: search, mode: 'insensitive' as const } },
            { sponsor: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  }

  const [trials, total] = await Promise.all([
    prisma.trial.findMany({
      where,
      include: TRIAL_INCLUDE,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.trial.count({ where }),
  ])

  return { trials, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
}

export async function getTrialById(id: string) {
  const trial = await prisma.trial.findUnique({
    where: { id },
    include: {
      ...TRIAL_INCLUDE,
      sites: {
        include: {
          investigator: {
            include: { user: { select: { firstName: true, lastName: true, email: true } } },
          },
          _count: { select: { trialPatients: true } },
        },
      },
    },
  })
  if (!trial) {
    throw AppError.notFound('Trial not found')
  }
  return trial
}

export async function createTrial(input: CreateTrialInput) {
  const trialCode = await generateTrialCode()

  return prisma.trial.create({
    data: {
      trialCode,
      name: input.name,
      description: input.description,
      sponsor: input.sponsor,
      phase: input.phase,
      status: 'PLANNED',
      startDate: input.startDate,
      endDate: input.endDate,
      trialManagerId: input.trialManagerId,
    },
    include: TRIAL_INCLUDE,
  })
}

export async function updateTrial(id: string, input: UpdateTrialInput) {
  const existing = await prisma.trial.findUnique({ where: { id } })
  if (!existing) {
    throw AppError.notFound('Trial not found')
  }

  return prisma.trial.update({
    where: { id },
    data: input,
    include: TRIAL_INCLUDE,
  })
}

export async function archiveTrial(id: string) {
  const existing = await prisma.trial.findUnique({ where: { id } })
  if (!existing) {
    throw AppError.notFound('Trial not found')
  }

  return prisma.trial.update({
    where: { id },
    data: { status: 'ARCHIVED' },
    include: TRIAL_INCLUDE,
  })
}
