export type QuestionType = 'MULTIPLE_CHOICE' | 'YES_NO' | 'RATING_SCALE' | 'TEXT' | 'NUMERIC'

export interface QuestionOption {
  id: string
  label: string
  value: string
  order: number
}

export interface Question {
  id: string
  text: string
  type: QuestionType
  order: number
  options: QuestionOption[]
}

export interface Questionnaire {
  id: string
  title: string
  description: string | null
  questions: Question[]
}

export interface QuestionnaireAssignment {
  id: string
  status: 'PENDING' | 'COMPLETED' | 'OVERDUE'
  dueDate: string | null
  assignedAt: string
  completedAt: string | null
  questionnaire: { id: string; title: string; description?: string | null }
  trialPatient?: { id: string; patient: { id: string; participantId: string } }
  visit: { id: string; name: string; scheduledDate: string } | null
}

export interface CreateQuestionnairePayload {
  title: string
  description?: string
  questions: Array<{
    text: string
    type: QuestionType
    order: number
    options?: Array<{ label: string; value: string; order: number }>
  }>
}

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  MULTIPLE_CHOICE: 'Multiple choice',
  YES_NO: 'Yes / No',
  RATING_SCALE: 'Rating scale',
  TEXT: 'Text',
  NUMERIC: 'Numeric',
}
