import { api } from '@/lib/api'
import type { ApiResponse } from '@/types/auth'
import type {
  Questionnaire,
  QuestionnaireAssignment,
  CreateQuestionnairePayload,
} from '@/types/questionnaire'

export async function listQuestionnaires(): Promise<Questionnaire[]> {
  const { data } = await api.get<ApiResponse<{ questionnaires: Questionnaire[] }>>(
    '/questionnaires'
  )
  if (!data.success) throw new Error(data.message)
  return data.data.questionnaires
}

export async function createQuestionnaire(
  payload: CreateQuestionnairePayload
): Promise<Questionnaire> {
  const { data } = await api.post<ApiResponse<{ questionnaire: Questionnaire }>>(
    '/questionnaires',
    payload
  )
  if (!data.success) throw new Error(data.message)
  return data.data.questionnaire
}

export async function assignQuestionnaire(
  questionnaireId: string,
  trialPatientId: string
): Promise<QuestionnaireAssignment> {
  const { data } = await api.post<ApiResponse<{ assignment: QuestionnaireAssignment }>>(
    `/questionnaires/${questionnaireId}/assign`,
    { trialPatientId }
  )
  if (!data.success) throw new Error(data.message)
  return data.data.assignment
}

export async function listAssignments(): Promise<QuestionnaireAssignment[]> {
  const { data } = await api.get<
    ApiResponse<{ assignments: QuestionnaireAssignment[] }>
  >('/questionnaires/assignments')
  if (!data.success) throw new Error(data.message)
  return data.data.assignments
}
