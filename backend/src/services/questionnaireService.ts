import { prisma } from '../lib/prisma'
import { AppError } from '../utils/AppError'
import type { CreateQuestionnaireInput, AssignQuestionnaireInput } from '../validators/questionnaireValidators'

const QUESTIONNAIRE_INCLUDE = {
  questions: {
    orderBy: { order: 'asc' as const },
    include: { options: { orderBy: { order: 'asc' as const } } },
  },
} as const

const ASSIGNMENT_INCLUDE = {
  questionnaire: { select: { id: true, title: true } },
  trialPatient: {
    select: { id: true, patient: { select: { id: true, participantId: true } } },
  },
  visit: { select: { id: true, name: true, scheduledDate: true } },
} as const

export async function listQuestionnaires(trialId?: string) {
  return prisma.questionnaire.findMany({
    where: trialId ? { trialId } : {},
    include: QUESTIONNAIRE_INCLUDE,
    orderBy: { createdAt: 'desc' },
  })
}

export async function getQuestionnaireById(id: string) {
  const questionnaire = await prisma.questionnaire.findUnique({
    where: { id },
    include: QUESTIONNAIRE_INCLUDE,
  })
  if (!questionnaire) {
    throw AppError.notFound('Questionnaire not found')
  }
  return questionnaire
}

export async function createQuestionnaire(input: CreateQuestionnaireInput) {
  return prisma.questionnaire.create({
    data: {
      trialId: input.trialId,
      title: input.title,
      description: input.description,
      questions: {
        create: input.questions.map((q: CreateQuestionnaireInput['questions'][number]) => ({
          text: q.text,
          type: q.type,
          order: q.order,
          options: q.options ? { create: q.options } : undefined,
        })),
      },
    },
    include: QUESTIONNAIRE_INCLUDE,
  })
}

export async function assignQuestionnaire(questionnaireId: string, input: AssignQuestionnaireInput) {
  const [questionnaire, trialPatient] = await Promise.all([
    prisma.questionnaire.findUnique({ where: { id: questionnaireId } }),
    prisma.trialPatient.findUnique({ where: { id: input.trialPatientId } }),
  ])

  if (!questionnaire) throw AppError.badRequest('The specified questionnaire does not exist')
  if (!trialPatient) throw AppError.badRequest('The specified enrollment does not exist')

  return prisma.questionnaireAssignment.create({
    data: {
      questionnaireId,
      trialPatientId: input.trialPatientId,
      visitId: input.visitId,
      dueDate: input.dueDate,
      status: 'PENDING',
    },
    include: ASSIGNMENT_INCLUDE,
  })
}

export async function listAssignments(query: {
  trialPatientId?: string
  status?: string
  page: number
  pageSize: number
}) {
  const { trialPatientId, status, page, pageSize } = query

  const where = {
    ...(trialPatientId ? { trialPatientId } : {}),
    ...(status ? { status: status as never } : {}),
  }

  const [assignments, total] = await Promise.all([
    prisma.questionnaireAssignment.findMany({
      where,
      include: ASSIGNMENT_INCLUDE,
      orderBy: { assignedAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.questionnaireAssignment.count({ where }),
  ])

  return { assignments, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
}
