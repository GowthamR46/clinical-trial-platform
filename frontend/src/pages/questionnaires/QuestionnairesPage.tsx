import { useEffect, useState, type FormEvent } from 'react'
import { Plus, Loader2, ListChecks, X, Send } from 'lucide-react'
import * as questionnaireService from '@/services/questionnaireService'
import { listPatients } from '@/services/patientService'
import { getApiErrorMessage } from '@/services/authService'
import { Modal } from '@/components/ui/Modal'
import type { Questionnaire, QuestionnaireAssignment, QuestionType } from '@/types/questionnaire'
import type { PatientEnrollment } from '@/types/patient'

interface EnrollmentOption extends PatientEnrollment {
  participantId: string
}

interface DraftQuestion {
  text: string
  type: QuestionType
}

const QUESTION_TYPES: QuestionType[] = ['MULTIPLE_CHOICE', 'YES_NO', 'RATING_SCALE', 'TEXT', 'NUMERIC']

export function QuestionnairesPage() {
  const [questionnaires, setQuestionnaires] = useState<Questionnaire[] | null>(null)
  const [assignments, setAssignments] = useState<QuestionnaireAssignment[]>([])
  const [enrollments, setEnrollments] = useState<EnrollmentOption[]>([])
  const [loadError, setLoadError] = useState<string | null>(null)

  const [showCreate, setShowCreate] = useState(false)
  const [title, setTitle] = useState('')
  const [draftQuestions, setDraftQuestions] = useState<DraftQuestion[]>([{ text: '', type: 'TEXT' }])
  const [createError, setCreateError] = useState<string | null>(null)
  const [isCreating, setIsCreating] = useState(false)

  const [assignTarget, setAssignTarget] = useState<Questionnaire | null>(null)
  const [assignEnrollmentId, setAssignEnrollmentId] = useState('')
  const [assignError, setAssignError] = useState<string | null>(null)
  const [isAssigning, setIsAssigning] = useState(false)

  async function loadAll() {
    try {
      const [qResult, aResult, pResult] = await Promise.all([
        questionnaireService.listQuestionnaires(),
        questionnaireService.listAssignments(),
        listPatients(),
      ])
      setQuestionnaires(qResult)
      setAssignments(aResult)
      setEnrollments(
        pResult.patients.flatMap((p) =>
          p.trialEnrollments.map((e) => ({ ...e, participantId: p.participantId }))
        )
      )
      setLoadError(null)
    } catch (err) {
      setLoadError(getApiErrorMessage(err, 'Could not load questionnaires'))
    }
  }

  useEffect(() => {
    loadAll()
  }, [])

  function addQuestionRow() {
    setDraftQuestions((q) => [...q, { text: '', type: 'TEXT' }])
  }
  function removeQuestionRow(i: number) {
    setDraftQuestions((q) => q.filter((_, idx) => idx !== i))
  }
  function updateQuestionRow(i: number, patch: Partial<DraftQuestion>) {
    setDraftQuestions((q) => q.map((row, idx) => (idx === i ? { ...row, ...patch } : row)))
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault()
    setCreateError(null)

    const clean = draftQuestions.filter((q) => q.text.trim())
    if (!title.trim() || clean.length === 0) {
      setCreateError('Please add a title and at least one question.')
      return
    }

    setIsCreating(true)
    try {
      await questionnaireService.createQuestionnaire({
        title: title.trim(),
        questions: clean.map((q, i) => ({ text: q.text.trim(), type: q.type, order: i })),
      })
      setShowCreate(false)
      setTitle('')
      setDraftQuestions([{ text: '', type: 'TEXT' }])
      await loadAll()
    } catch (err) {
      setCreateError(getApiErrorMessage(err, 'Could not create questionnaire'))
    } finally {
      setIsCreating(false)
    }
  }

  async function handleAssign(e: FormEvent) {
    e.preventDefault()
    setAssignError(null)
    if (!assignTarget || !assignEnrollmentId) {
      setAssignError('Please select a patient enrollment.')
      return
    }
    setIsAssigning(true)
    try {
      await questionnaireService.assignQuestionnaire(assignTarget.id, assignEnrollmentId)
      setAssignTarget(null)
      await loadAll()
    } catch (err) {
      setAssignError(getApiErrorMessage(err, 'Could not assign questionnaire'))
    } finally {
      setIsAssigning(false)
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-text">Questionnaires</h1>
          <p className="mt-1 text-sm text-muted">Author questionnaires and assign them to patients.</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-background transition-transform hover:scale-[1.02]"
        >
          <Plus className="h-4 w-4" />
          New Questionnaire
        </button>
      </div>

      {loadError && (
        <div className="glass-card mb-4 border-error/30 p-4 text-sm text-error">{loadError}</div>
      )}

      {!questionnaires && !loadError && (
        <div className="flex items-center gap-2 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading questionnaires…
        </div>
      )}

      {questionnaires && questionnaires.length === 0 && (
        <div className="glass-card flex flex-col items-center gap-3 p-12 text-center">
          <ListChecks className="h-8 w-8 text-muted-2" />
          <p className="text-sm text-muted">No questionnaires yet.</p>
        </div>
      )}

      {questionnaires && questionnaires.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {questionnaires.map((q) => (
            <div key={q.id} className="glass-card p-5">
              <p className="text-sm font-semibold text-text">{q.title}</p>
              <p className="mt-1 text-xs text-muted-2">{q.questions.length} question(s)</p>
              <button
                onClick={() => {
                  setAssignTarget(q)
                  setAssignError(null)
                  setAssignEnrollmentId(enrollments[0]?.id ?? '')
                }}
                disabled={enrollments.length === 0}
                className="mt-4 flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-muted hover:bg-white/5 hover:text-text disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                Assign to patient
              </button>
            </div>
          ))}
        </div>
      )}

      {assignments.length > 0 && (
        <div className="mt-8">
          <h2 className="mb-3 font-display text-lg font-semibold text-text">Assignments</h2>
          <div className="glass-card overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/5 text-xs uppercase tracking-wider text-muted-2">
                  <th className="px-5 py-3 font-medium">Questionnaire</th>
                  <th className="px-5 py-3 font-medium">Participant</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {assignments.map((a) => (
                  <tr key={a.id} className="border-b border-white/5 last:border-0 hover:bg-white/5">
                    <td className="px-5 py-3 text-text">{a.questionnaire.title}</td>
                    <td className="px-5 py-3 font-mono text-xs text-muted">
                      {a.trialPatient?.patient.participantId ?? '—'}
                    </td>
                    <td className="px-5 py-3 text-muted">{a.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showCreate && (
        <Modal title="Create Questionnaire" onClose={() => setShowCreate(false)}>
          <form className="space-y-4" onSubmit={handleCreate}>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-surface/60 px-3.5 py-2.5 text-sm text-text placeholder:text-muted-2 focus:border-primary/40 focus:outline-none"
                placeholder="e.g. Weekly Wellbeing Check-in"
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-xs font-medium text-muted">Questions</label>
                <button
                  type="button"
                  onClick={addQuestionRow}
                  className="text-xs font-medium text-primary hover:underline"
                >
                  + Add question
                </button>
              </div>
              <div className="space-y-2 max-h-64 overflow-y-auto scrollbar-thin pr-1">
                {draftQuestions.map((q, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <input
                      value={q.text}
                      onChange={(e) => updateQuestionRow(i, { text: e.target.value })}
                      placeholder="e.g. How are you feeling today?"
                      className="flex-1 rounded-lg border border-white/10 bg-surface/60 px-3 py-2 text-xs text-text placeholder:text-muted-2 focus:border-primary/40 focus:outline-none"
                    />
                    <select
                      value={q.type}
                      onChange={(e) => updateQuestionRow(i, { type: e.target.value as QuestionType })}
                      className="rounded-lg border border-white/10 bg-surface/60 px-2 py-2 text-xs text-text focus:border-primary/40 focus:outline-none"
                    >
                      {QUESTION_TYPES.map((t) => (
                        <option key={t} value={t} className="bg-surface">
                          {t}
                        </option>
                      ))}
                    </select>
                    {draftQuestions.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeQuestionRow(i)}
                        className="text-muted-2 hover:text-error"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {createError && (
              <p className="rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-xs text-error">
                {createError}
              </p>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-muted hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isCreating}
                className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-background disabled:opacity-60"
              >
                {isCreating && <Loader2 className="h-4 w-4 animate-spin" />}
                {isCreating ? 'Creating…' : 'Create Questionnaire'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {assignTarget && (
        <Modal title={`Assign "${assignTarget.title}"`} onClose={() => setAssignTarget(null)}>
          <form className="space-y-4" onSubmit={handleAssign}>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">Patient enrollment</label>
              <select
                value={assignEnrollmentId}
                onChange={(e) => setAssignEnrollmentId(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-surface/60 px-3.5 py-2.5 text-sm text-text focus:border-primary/40 focus:outline-none"
              >
                {enrollments.map((en) => (
                  <option key={en.id} value={en.id} className="bg-surface">
                    {en.participantId} — {en.trial.trialCode}
                  </option>
                ))}
              </select>
            </div>

            {assignError && (
              <p className="rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-xs text-error">
                {assignError}
              </p>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setAssignTarget(null)}
                className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-muted hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isAssigning}
                className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-background disabled:opacity-60"
              >
                {isAssigning && <Loader2 className="h-4 w-4 animate-spin" />}
                {isAssigning ? 'Assigning…' : 'Assign'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
