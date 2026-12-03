import { api } from '@/lib/api'
import type { ApiResponse } from '@/types/auth'
import type { QuestionnaireAssignment } from '@/types/questionnaire'

interface AssignmentDetail extends QuestionnaireAssignment {
  questionnaire: QuestionnaireAssignment['questionnaire'] & {
    questions: import('@/types/questionnaire').Question[]
  }
}

export async function listMyAssignments(): Promise<QuestionnaireAssignment[]> {
  const { data } = await api.get<ApiResponse<{ assignments: QuestionnaireAssignment[] }>>('/ecoa')
  if (!data.success) throw new Error(data.message)
  return data.data.assignments
}

export async function getMyAssignment(assignmentId: string): Promise<AssignmentDetail> {
  const { data } = await api.get<ApiResponse<{ assignment: AssignmentDetail }>>(
    `/ecoa/${assignmentId}`
  )
  if (!data.success) throw new Error(data.message)
  return data.data.assignment
}

export interface SubmitResponseInput {
  questionId: string
  selectedOptionId?: string
  answerText?: string
  answerNumeric?: number
}

export async function submitMyResponses(
  assignmentId: string,
  responses: SubmitResponseInput[]
): Promise<QuestionnaireAssignment> {
  const { data } = await api.post<ApiResponse<{ assignment: QuestionnaireAssignment }>>(
    `/ecoa/${assignmentId}/submit`,
    { responses }
  )
  if (!data.success) throw new Error(data.message)
  return data.data.assignment
}
