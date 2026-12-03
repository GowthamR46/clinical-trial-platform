import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Loader2, ArrowLeft, Check, Send } from 'lucide-react'
import * as ecrfService from '@/services/ecrfService'
import { getApiErrorMessage } from '@/services/authService'
import { useAuthStore } from '@/store/authStore'
import type { ECRFSubmission } from '@/types/ecrf'
import { ECRF_STATUS_LABELS } from '@/types/ecrf'

export function EcrfDetailPage() {
  const { ecrfId } = useParams<{ ecrfId: string }>()
  const navigate = useNavigate()
  const role = useAuthStore((s) => s.user?.role)
  const canReview = role === 'ADMIN' || role === 'TRIAL_MANAGER'

  const [submission, setSubmission] = useState<ECRFSubmission | null>(null)
  const [values, setValues] = useState<Record<string, string>>({})
  const [loadError, setLoadError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [isSubmittingForm, setIsSubmittingForm] = useState(false)
  const [isReviewing, setIsReviewing] = useState(false)

  async function load() {
    if (!ecrfId) return
    try {
      const result = await ecrfService.getSubmission(ecrfId)
      setSubmission(result)
      const initialValues: Record<string, string> = {}
      for (const field of result.template.fields) {
        const existing = result.responses.find((r) => r.fieldId === field.id)
        initialValues[field.id] = existing?.value ?? ''
      }
      setValues(initialValues)
      setLoadError(null)
    } catch (err) {
      setLoadError(getApiErrorMessage(err, 'Could not load submission'))
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ecrfId])

  const isLocked = submission?.status === 'REVIEWED'

  async function handleSave() {
    if (!submission) return
    setActionError(null)
    setIsSaving(true)
    try {
      const responses = submission.template.fields.map((f) => ({
        fieldId: f.id,
        value: values[f.id]?.trim() ? values[f.id] : null,
      }))
      const updated = await ecrfService.saveResponses(submission.id, responses)
      setSubmission(updated)
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Could not save responses'))
    } finally {
      setIsSaving(false)
    }
  }

  async function handleSubmit() {
    if (!submission) return
    setActionError(null)
    setIsSubmittingForm(true)
    try {
      await handleSave()
      const updated = await ecrfService.submitSubmission(submission.id)
      setSubmission(updated)
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Could not submit — check required fields'))
    } finally {
      setIsSubmittingForm(false)
    }
  }

  async function handleReview() {
    if (!submission) return
    setActionError(null)
    setIsReviewing(true)
    try {
      const updated = await ecrfService.reviewSubmission(submission.id)
      setSubmission(updated)
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Could not review submission'))
    } finally {
      setIsReviewing(false)
    }
  }

  if (loadError) {
    return <div className="glass-card border-error/30 p-4 text-sm text-error">{loadError}</div>
  }

  if (!submission) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading…
      </div>
    )
  }

  return (
    <div>
      <button
        onClick={() => navigate('/ecrf')}
        className="mb-4 flex items-center gap-1.5 text-sm text-muted hover:text-text"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to eCRF
      </button>

      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-text">{submission.template.name}</h1>
          <p className="mt-1 text-sm text-muted">
            {submission.trialPatient.patient.participantId} — {submission.visit.name}
          </p>
        </div>
        <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
          {ECRF_STATUS_LABELS[submission.status]}
        </span>
      </div>

      <div className="glass-card space-y-5 p-6">
        {submission.template.fields.map((field) => (
          <div key={field.id}>
            <label className="mb-1.5 block text-xs font-medium text-muted">
              {field.label}
              {field.required && <span className="text-error"> *</span>}
            </label>
            {field.fieldType === 'BOOLEAN' ? (
              <select
                disabled={isLocked}
                value={values[field.id] ?? ''}
                onChange={(e) => setValues((v) => ({ ...v, [field.id]: e.target.value }))}
                className="w-full rounded-xl border border-white/10 bg-surface/60 px-3.5 py-2.5 text-sm text-text focus:border-primary/40 focus:outline-none disabled:opacity-60"
              >
                <option value="" className="bg-surface">
                  —
                </option>
                <option value="true" className="bg-surface">
                  Yes
                </option>
                <option value="false" className="bg-surface">
                  No
                </option>
              </select>
            ) : (
              <input
                disabled={isLocked}
                type={
                  field.fieldType === 'NUMBER' ? 'number' : field.fieldType === 'DATE' ? 'date' : 'text'
                }
                value={values[field.id] ?? ''}
                onChange={(e) => setValues((v) => ({ ...v, [field.id]: e.target.value }))}
                className="w-full rounded-xl border border-white/10 bg-surface/60 px-3.5 py-2.5 text-sm text-text focus:border-primary/40 focus:outline-none disabled:opacity-60"
              />
            )}
          </div>
        ))}

        {actionError && (
          <p className="rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-xs text-error">
            {actionError}
          </p>
        )}

        {!isLocked && (
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              onClick={handleSave}
              disabled={isSaving || isSubmittingForm}
              className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-muted hover:bg-white/5 hover:text-text disabled:opacity-60"
            >
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              Save draft
            </button>
            {submission.status === 'DRAFT' && (
              <button
                onClick={handleSubmit}
                disabled={isSaving || isSubmittingForm}
                className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-background disabled:opacity-60"
              >
                {isSubmittingForm ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                Submit
              </button>
            )}
            {submission.status === 'SUBMITTED' && canReview && (
              <button
                onClick={handleReview}
                disabled={isReviewing}
                className="flex items-center gap-2 rounded-xl bg-success px-4 py-2.5 text-sm font-semibold text-background disabled:opacity-60"
              >
                {isReviewing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                Mark Reviewed
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
