import { prisma } from '../lib/prisma'
import { AppError } from '../utils/AppError'
import type {
  CreateTemplateInput,
  CreateSubmissionInput,
  SaveResponsesInput,
} from '../validators/ecrfValidators'

const TEMPLATE_INCLUDE = {
  fields: { orderBy: { order: 'asc' as const } },
  trial: { select: { id: true, trialCode: true, name: true } },
} as const

const SUBMISSION_INCLUDE = {
  template: { include: { fields: { orderBy: { order: 'asc' as const } } } },
  visit: { select: { id: true, name: true, scheduledDate: true, status: true } },
  trialPatient: {
    select: { id: true, patient: { select: { id: true, participantId: true } } },
  },
  reviewedBy: { select: { id: true, firstName: true, lastName: true } },
  responses: true,
} as const

export async function listTemplates(trialId?: string) {
  return prisma.eCRFTemplate.findMany({
    where: trialId ? { trialId } : {},
    include: TEMPLATE_INCLUDE,
    orderBy: { createdAt: 'desc' },
  })
}

export async function getTemplateById(id: string) {
  const template = await prisma.eCRFTemplate.findUnique({ where: { id }, include: TEMPLATE_INCLUDE })
  if (!template) {
    throw AppError.notFound('eCRF template not found')
  }
  return template
}

export async function createTemplate(input: CreateTemplateInput) {
  const trial = await prisma.trial.findUnique({ where: { id: input.trialId } })
  if (!trial) {
    throw AppError.badRequest('The specified trial does not exist')
  }

  return prisma.eCRFTemplate.create({
    data: {
      trialId: input.trialId,
      name: input.name,
      description: input.description,
      fields: { create: input.fields },
    },
    include: TEMPLATE_INCLUDE,
  })
}

export async function listSubmissions(query: {
  visitId?: string
  trialPatientId?: string
  status?: string
  page: number
  pageSize: number
}) {
  const { visitId, trialPatientId, status, page, pageSize } = query

  const where = {
    ...(visitId ? { visitId } : {}),
    ...(trialPatientId ? { trialPatientId } : {}),
    ...(status ? { status: status as never } : {}),
  }

  const [submissions, total] = await Promise.all([
    prisma.eCRFSubmission.findMany({
      where,
      include: SUBMISSION_INCLUDE,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.eCRFSubmission.count({ where }),
  ])

  return { submissions, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
}

export async function getSubmissionById(id: string) {
  const submission = await prisma.eCRFSubmission.findUnique({ where: { id }, include: SUBMISSION_INCLUDE })
  if (!submission) {
    throw AppError.notFound('eCRF submission not found')
  }
  return submission
}

export async function createSubmission(input: CreateSubmissionInput) {
  const [template, visit] = await Promise.all([
    prisma.eCRFTemplate.findUnique({ where: { id: input.templateId } }),
    prisma.visit.findUnique({ where: { id: input.visitId } }),
  ])

  if (!template) throw AppError.badRequest('The specified template does not exist')
  if (!visit) throw AppError.badRequest('The specified visit does not exist')

  return prisma.eCRFSubmission.create({
    data: {
      templateId: input.templateId,
      visitId: input.visitId,
      trialPatientId: visit.trialPatientId,
      status: 'DRAFT',
    },
    include: SUBMISSION_INCLUDE,
  })
}

export async function saveResponses(submissionId: string, input: SaveResponsesInput) {
  const submission = await prisma.eCRFSubmission.findUnique({ where: { id: submissionId } })
  if (!submission) {
    throw AppError.notFound('eCRF submission not found')
  }
  if (submission.status === 'REVIEWED') {
    throw AppError.badRequest('Cannot edit a submission that has already been reviewed')
  }

  await prisma.$transaction(
    input.responses.map((r: SaveResponsesInput['responses'][number]) =>
      prisma.eCRFResponse.upsert({
        where: { submissionId_fieldId: { submissionId, fieldId: r.fieldId } },
        create: { submissionId, fieldId: r.fieldId, value: r.value },
        update: { value: r.value },
      })
    )
  )

  return getSubmissionById(submissionId)
}

export async function submitSubmission(id: string) {
  const submission = await prisma.eCRFSubmission.findUnique({
    where: { id },
    include: { template: { include: { fields: true } }, responses: true },
  })
  if (!submission) {
    throw AppError.notFound('eCRF submission not found')
  }

  const requiredFieldIds = submission.template.fields
    .filter((f: { required: boolean; id: string }) => f.required)
    .map((f: { id: string }) => f.id)
  const answeredFieldIds = new Set(
    submission.responses.filter((r: { value: string | null }) => r.value !== null && r.value !== '').map((r: { fieldId: string }) => r.fieldId)
  )
  const missing = requiredFieldIds.filter((fid: string) => !answeredFieldIds.has(fid))

  if (missing.length > 0) {
    throw AppError.badRequest('Required field missing', missing.map((fieldId: string) => ({ field: fieldId, message: 'Required field missing' })))
  }

  return prisma.eCRFSubmission.update({
    where: { id },
    data: { status: 'SUBMITTED', submittedAt: new Date() },
    include: SUBMISSION_INCLUDE,
  })
}

export async function reviewSubmission(id: string, reviewedById: string) {
  const submission = await prisma.eCRFSubmission.findUnique({ where: { id } })
  if (!submission) {
    throw AppError.notFound('eCRF submission not found')
  }
  if (submission.status !== 'SUBMITTED') {
    throw AppError.badRequest('Only submitted eCRFs can be reviewed')
  }

  return prisma.eCRFSubmission.update({
    where: { id },
    data: { status: 'REVIEWED', reviewedAt: new Date(), reviewedById },
    include: SUBMISSION_INCLUDE,
  })
}
