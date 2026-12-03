import { prisma } from '../lib/prisma'
import { AppError } from '../utils/AppError'
import type { CreateSiteInput, UpdateSiteInput, ListSitesQuery } from '../validators/siteValidators'

const SITE_INCLUDE = {
  trial: { select: { id: true, trialCode: true, name: true } },
  investigator: {
    include: { user: { select: { firstName: true, lastName: true, email: true } } },
  },
  _count: { select: { trialPatients: true } },
} as const

async function generateSiteCode(location: string): Promise<string> {
  const prefix = location
    .split(',')[0]
    ?.trim()
    .slice(0, 3)
    .toUpperCase()
    .replace(/[^A-Z]/g, '') || 'STE'
  const count = await prisma.site.count()
  return `${prefix}-${String(count + 1).padStart(3, '0')}`
}

export async function listSites(query: ListSitesQuery) {
  const { trialId, status, page, pageSize } = query

  const where = {
    ...(trialId ? { trialId } : {}),
    ...(status ? { status } : {}),
  }

  const [sites, total] = await Promise.all([
    prisma.site.findMany({
      where,
      include: SITE_INCLUDE,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.site.count({ where }),
  ])

  return { sites, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
}

export async function getSiteById(id: string) {
  const site = await prisma.site.findUnique({ where: { id }, include: SITE_INCLUDE })
  if (!site) {
    throw AppError.notFound('Site not found')
  }
  return site
}

export async function createSite(input: CreateSiteInput) {
  const trial = await prisma.trial.findUnique({ where: { id: input.trialId } })
  if (!trial) {
    throw AppError.badRequest('The specified trial does not exist')
  }

  if (input.investigatorId) {
    const investigator = await prisma.investigator.findUnique({ where: { id: input.investigatorId } })
    if (!investigator) {
      throw AppError.badRequest('The specified investigator does not exist')
    }
  }

  const siteCode = await generateSiteCode(input.location)

  return prisma.site.create({
    data: {
      siteCode,
      name: input.name,
      location: input.location,
      trialId: input.trialId,
      investigatorId: input.investigatorId,
      status: 'PENDING_ACTIVATION',
    },
    include: SITE_INCLUDE,
  })
}

export async function updateSite(id: string, input: UpdateSiteInput) {
  const existing = await prisma.site.findUnique({ where: { id } })
  if (!existing) {
    throw AppError.notFound('Site not found')
  }

  return prisma.site.update({
    where: { id },
    data: input,
    include: SITE_INCLUDE,
  })
}
