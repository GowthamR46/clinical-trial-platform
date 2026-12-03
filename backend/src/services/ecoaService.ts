import { prisma } from '../lib/prisma'
import { AppError } from '../utils/AppError'
import { getPatientProfileByUserId } from './patientService'
import type { SubmitResponsesInput } from '../validators/questionnaireValidators'

const ASSIGNMENT_WITH_QUESTIONNAIRE_INCLUDE = {
  questionnaire: {
    include: {
      questions: {
        orderBy: { order: 'asc' as const },
        include: { options: { orderBy: { order: 'asc' as const } } },
      },
    },
  },
  visit: { select: { id: true, name: true, scheduledDate: true } },
} as const

async function assertOwnsAssignment(assignmentId: string, userId: string) {
  const patient = await getPatientProfileByUserId(userId)
  const assignment = await prisma.questionnaireAssignment.findUnique({
    where: { id: assignmentId },
    include: { trialPatient: true, ...ASSIGNMENT_WITH_QUESTIONNAIRE_INCLUDE },
  })
  if (!assignment) {
    throw AppError.notFound('Questionnaire assignment not found')
  }
  if (assignment.trialPatient.patientId !== patient.id) {
    throw AppError.forbidden('You do not have access to this questionnaire')
  }
  return assignment
}

export async function listMyAssignments(userId: string) {
  const patient = await getPatientProfileByUserId(userId)

  return prisma.questionnaireAssignment.findMany({
    where: { trialPatient: { patientId: patient.id } },
    include: {
      questionnaire: { select: { id: true, title: true, description: true } },
      visit: { select: { id: true, name: true, scheduledDate: true } },
    },
    orderBy: { assignedAt: 'desc' },
  })
}

export async function getMyAssignment(assignmentId: string, userId: string) {
  return assertOwnsAssignment(assignmentId, userId)
}

export async function submitMyResponses(
  assignmentId: string,
  userId: string,
  input: SubmitResponsesInput
) {
  const assignment = await assertOwnsAssignment(assignmentId, userId)

  if (assignment.status === 'COMPLETED') {
    throw AppError.conflict('This questionnaire has already been completed')
  }

  await prisma.$transaction(
    input.responses.map((r: SubmitResponsesInput['responses'][number]) =>
      prisma.patientResponse.upsert({
        where: { assignmentId_questionId: { assignmentId, questionId: r.questionId } },
        create: {
          assignmentId,
          questionId: r.questionId,
          selectedOptionId: r.selectedOptionId,
          answerText: r.answerText,
          answerNumeric: r.answerNumeric,
        },
        update: {
          selectedOptionId: r.selectedOptionId,
          answerText: r.answerText,
          answerNumeric: r.answerNumeric,
        },
      })
    )
  )

  return prisma.questionnaireAssignment.update({
    where: { id: assignmentId },
    data: { status: 'COMPLETED', completedAt: new Date() },
    include: ASSIGNMENT_WITH_QUESTIONNAIRE_INCLUDE,
  })
}
