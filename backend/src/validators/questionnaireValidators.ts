import { z } from 'zod'

export const QUESTION_TYPES = ['MULTIPLE_CHOICE', 'YES_NO', 'RATING_SCALE', 'TEXT', 'NUMERIC'] as const

export const createQuestionnaireSchema = z.object({
  trialId: z.string().min(1).optional(),
  title: z.string().trim().min(1, 'Title is required').max(200),
  description: z.string().trim().max(2000).optional(),
  questions: z
    .array(
      z.object({
        text: z.string().trim().min(1, 'Question text is required').max(500),
        type: z.enum(QUESTION_TYPES),
        order: z.number().int().min(0).default(0),
        options: z
          .array(
            z.object({
              label: z.string().trim().min(1).max(200),
              value: z.string().trim().min(1).max(200),
              order: z.number().int().min(0).default(0),
            })
          )
          .optional(),
      })
    )
    .min(1, 'At least one question is required'),
})

export const assignQuestionnaireSchema = z.object({
  trialPatientId: z.string().min(1, 'Enrollment id is required'),
  visitId: z.string().min(1).optional(),
  dueDate: z.coerce.date().optional(),
})

export const questionnaireIdParamSchema = z.object({
  id: z.string().min(1, 'Questionnaire id is required'),
})

export const listAssignmentsQuerySchema = z.object({
  trialPatientId: z.string().optional(),
  status: z.enum(['PENDING', 'COMPLETED', 'OVERDUE']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
})

export const assignmentIdParamSchema = z.object({
  assignmentId: z.string().min(1, 'Assignment id is required'),
})

export const submitResponsesSchema = z.object({
  responses: z
    .array(
      z.object({
        questionId: z.string().min(1),
        selectedOptionId: z.string().min(1).optional(),
        answerText: z.string().max(2000).optional(),
        answerNumeric: z.number().optional(),
      })
    )
    .min(1, 'At least one response is required'),
})

export type CreateQuestionnaireInput = z.infer<typeof createQuestionnaireSchema>
export type AssignQuestionnaireInput = z.infer<typeof assignQuestionnaireSchema>
export type SubmitResponsesInput = z.infer<typeof submitResponsesSchema>
