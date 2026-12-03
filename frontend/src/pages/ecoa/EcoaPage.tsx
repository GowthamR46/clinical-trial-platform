import { useEffect, useState } from 'react'
import { Loader2, ClipboardCheck, ArrowLeft } from 'lucide-react'
import * as ecoaService from '@/services/ecoaService'
import { getApiErrorMessage } from '@/services/authService'
import type { QuestionnaireAssignment, Question } from '@/types/questionnaire'

interface AssignmentDetail extends QuestionnaireAssignment {
  questionnaire: QuestionnaireAssignment['questionnaire'] & { questions: Question[] }
}

export function EcoaPage() {
  const [assignments, setAssignments] = useState<QuestionnaireAssignment[] | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [active, setActive] = useState<AssignmentDetail | null>(null)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [detailError, setDetailError] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function loadList() {
    ecoaService
      .listMyAssignments()
      .then(setAssignments)
      .catch((err) => setLoadError(getApiErrorMessage(err, 'Could not load your questionnaires')))
  }

  useEffect(() => {
    loadList()
  }, [])

  async function openAssignment(id: string) {
    setDetailError(null)
    try {
      const detail = await ecoaService.getMyAssignment(id)
      setActive(detail)
      setAnswers({})
    } catch (err) {
      setDetailError(getApiErrorMessage(err, 'Could not load questionnaire'))
    }
  }

  async function handleSubmit() {
    if (!active) return
    setSubmitError(null)
    setIsSubmitting(true)
    try {
      const responses = active.questionnaire.questions.map((q) => {
        if (q.type === 'MULTIPLE_CHOICE' || q.type === 'YES_NO') {
          return { questionId: q.id, selectedOptionId: answers[q.id] || undefined }
        }
        if (q.type === 'NUMERIC' || q.type === 'RATING_SCALE') {
          return { questionId: q.id, answerNumeric: answers[q.id] ? Number(answers[q.id]) : undefined }
        }
        return { questionId: q.id, answerText: answers[q.id] || undefined }
      })
      await ecoaService.submitMyResponses(active.id, responses)
      setActive(null)
      loadList()
    } catch (err) {
      setSubmitError(getApiErrorMessage(err, 'Could not submit responses'))
    } finally {
      setIsSubmitting(false)
    }
  }

  if (active) {
    return (
      <div>
        <button
          onClick={() => setActive(null)}
          className="mb-4 flex items-center gap-1.5 text-sm text-muted hover:text-text"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to my questionnaires
        </button>

        <div className="glass-card mx-auto max-w-xl p-6">
          <h1 className="font-display text-xl font-semibold text-text">
            {active.questionnaire.title}
          </h1>
          {active.questionnaire.description && (
            <p className="mt-1 text-sm text-muted">{active.questionnaire.description}</p>
          )}

          <div className="mt-6 space-y-5">
            {active.questionnaire.questions.map((q) => (
              <div key={q.id}>
                <label className="mb-2 block text-sm text-text">{q.text}</label>
                {(q.type === 'MULTIPLE_CHOICE' || q.type === 'YES_NO') && (
                  <div className="flex flex-wrap gap-2">
                    {q.options.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setAnswers((a) => ({ ...a, [q.id]: opt.id }))}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                          answers[q.id] === opt.id
                            ? 'border-primary bg-primary/10 text-primary'
                            : 'border-white/10 text-muted hover:bg-white/5'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
                {(q.type === 'NUMERIC' || q.type === 'RATING_SCALE') && (
                  <input
                    type="number"
                    value={answers[q.id] ?? ''}
                    onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))}
                    className="w-full rounded-xl border border-white/10 bg-surface/60 px-3.5 py-2.5 text-sm text-text focus:border-primary/40 focus:outline-none"
                  />
                )}
                {q.type === 'TEXT' && (
                  <textarea
                    value={answers[q.id] ?? ''}
                    onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))}
                    rows={3}
                    className="w-full rounded-xl border border-white/10 bg-surface/60 px-3.5 py-2.5 text-sm text-text focus:border-primary/40 focus:outline-none"
                  />
                )}
              </div>
            ))}
          </div>

          {submitError && (
            <p className="mt-4 rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-xs text-error">
              {submitError}
            </p>
          )}

          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="mt-6 flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-background disabled:opacity-60"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {isSubmitting ? 'Submitting…' : 'Submit'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-text">eCOA</h1>
        <p className="mt-1 text-sm text-muted">Your assigned questionnaires.</p>
      </div>

      {loadError && (
        <div className="glass-card mb-4 border-error/30 p-4 text-sm text-error">{loadError}</div>
      )}
      {detailError && (
        <div className="glass-card mb-4 border-error/30 p-4 text-sm text-error">{detailError}</div>
      )}

      {!assignments && !loadError && (
        <div className="flex items-center gap-2 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading…
        </div>
      )}

      {assignments && assignments.length === 0 && (
        <div className="glass-card flex flex-col items-center gap-3 p-12 text-center">
          <ClipboardCheck className="h-8 w-8 text-muted-2" />
          <p className="text-sm text-muted">No questionnaires assigned to you yet.</p>
        </div>
      )}

      {assignments && assignments.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {assignments.map((a) => (
            <button
              key={a.id}
              onClick={() => a.status !== 'COMPLETED' && openAssignment(a.id)}
              disabled={a.status === 'COMPLETED'}
              className="glass-card p-5 text-left transition-transform hover:scale-[1.01] disabled:cursor-default disabled:opacity-60"
            >
              <p className="text-sm font-semibold text-text">{a.questionnaire.title}</p>
              <span
                className={`mt-3 inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                  a.status === 'COMPLETED'
                    ? 'border-success/30 bg-success/10 text-success'
                    : 'border-primary/30 bg-primary/10 text-primary'
                }`}
              >
                {a.status === 'COMPLETED' ? 'Completed' : 'Pending — tap to complete'}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
