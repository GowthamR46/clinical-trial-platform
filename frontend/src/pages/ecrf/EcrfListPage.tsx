import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Loader2, ClipboardList, X } from 'lucide-react'
import * as ecrfService from '@/services/ecrfService'
import { listTrials } from '@/services/trialService'
import { listVisits } from '@/services/visitService'
import { getApiErrorMessage } from '@/services/authService'
import { Modal } from '@/components/ui/Modal'
import type { ECRFTemplate, ECRFSubmission, ECRFFieldType } from '@/types/ecrf'
import { ECRF_STATUS_LABELS } from '@/types/ecrf'
import type { Trial } from '@/types/trial'
import type { Visit } from '@/types/visit'

const FIELD_TYPES: ECRFFieldType[] = ['TEXT', 'NUMBER', 'DATE', 'BOOLEAN', 'SELECT']

interface DraftField {
  label: string
  fieldType: ECRFFieldType
  required: boolean
}

function StatusBadge({ status }: { status: ECRFSubmission['status'] }) {
  const colors: Record<ECRFSubmission['status'], string> = {
    DRAFT: 'bg-white/5 text-muted-2 border-white/10',
    SUBMITTED: 'bg-warning/10 text-warning border-warning/30',
    REVIEWED: 'bg-success/10 text-success border-success/30',
  }
  return (
    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${colors[status]}`}>
      {ECRF_STATUS_LABELS[status]}
    </span>
  )
}

export function EcrfListPage() {
  const [templates, setTemplates] = useState<ECRFTemplate[] | null>(null)
  const [submissions, setSubmissions] = useState<ECRFSubmission[] | null>(null)
  const [trials, setTrials] = useState<Trial[]>([])
  const [visits, setVisits] = useState<Visit[]>([])
  const [loadError, setLoadError] = useState<string | null>(null)

  const [showTemplateForm, setShowTemplateForm] = useState(false)
  const [templateTrialId, setTemplateTrialId] = useState('')
  const [templateName, setTemplateName] = useState('')
  const [draftFields, setDraftFields] = useState<DraftField[]>([
    { label: '', fieldType: 'TEXT', required: false },
  ])
  const [templateError, setTemplateError] = useState<string | null>(null)
  const [isSavingTemplate, setIsSavingTemplate] = useState(false)

  const [showSubmissionForm, setShowSubmissionForm] = useState(false)
  const [submissionTemplateId, setSubmissionTemplateId] = useState('')
  const [submissionVisitId, setSubmissionVisitId] = useState('')
  const [submissionError, setSubmissionError] = useState<string | null>(null)
  const [isCreatingSubmission, setIsCreatingSubmission] = useState(false)

  async function loadAll() {
    try {
      const [templatesResult, submissionsResult, trialsResult, visitsResult] = await Promise.all([
        ecrfService.listTemplates(),
        ecrfService.listSubmissions(),
        listTrials(),
        listVisits(),
      ])
      setTemplates(templatesResult)
      setSubmissions(submissionsResult)
      setTrials(trialsResult.trials)
      setVisits(visitsResult.visits)
      if (!templateTrialId && trialsResult.trials.length > 0) {
        setTemplateTrialId(trialsResult.trials[0].id)
      }
      if (!submissionTemplateId && templatesResult.length > 0) {
        setSubmissionTemplateId(templatesResult[0].id)
      }
      setLoadError(null)
    } catch (err) {
      setLoadError(getApiErrorMessage(err, 'Could not load eCRF data'))
    }
  }

  useEffect(() => {
    loadAll()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function addFieldRow() {
    setDraftFields((f) => [...f, { label: '', fieldType: 'TEXT', required: false }])
  }

  function removeFieldRow(index: number) {
    setDraftFields((f) => f.filter((_, i) => i !== index))
  }

  function updateFieldRow(index: number, patch: Partial<DraftField>) {
    setDraftFields((f) => f.map((row, i) => (i === index ? { ...row, ...patch } : row)))
  }

  async function handleCreateTemplate(e: FormEvent) {
    e.preventDefault()
    setTemplateError(null)

    const cleanFields = draftFields.filter((f) => f.label.trim())
    if (!templateTrialId || !templateName.trim() || cleanFields.length === 0) {
      setTemplateError('Please select a trial, name the form, and add at least one field.')
      return
    }

    setIsSavingTemplate(true)
    try {
      await ecrfService.createTemplate({
        trialId: templateTrialId,
        name: templateName.trim(),
        fields: cleanFields.map((f, i) => ({ ...f, label: f.label.trim(), order: i })),
      })
      setShowTemplateForm(false)
      setTemplateName('')
      setDraftFields([{ label: '', fieldType: 'TEXT', required: false }])
      await loadAll()
    } catch (err) {
      setTemplateError(getApiErrorMessage(err, 'Could not create eCRF template'))
    } finally {
      setIsSavingTemplate(false)
    }
  }

  async function handleCreateSubmission(e: FormEvent) {
    e.preventDefault()
    setSubmissionError(null)

    if (!submissionTemplateId || !submissionVisitId) {
      setSubmissionError('Please select a template and a visit.')
      return
    }

    setIsCreatingSubmission(true)
    try {
      await ecrfService.createSubmission(submissionTemplateId, submissionVisitId)
      setShowSubmissionForm(false)
      await loadAll()
    } catch (err) {
      setSubmissionError(getApiErrorMessage(err, 'Could not start eCRF submission'))
    } finally {
      setIsCreatingSubmission(false)
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-text">eCRF</h1>
          <p className="mt-1 text-sm text-muted">Electronic case report forms.</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowTemplateForm(true)}
            className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-muted hover:bg-white/5 hover:text-text"
          >
            <Plus className="h-4 w-4" />
            New Template
          </button>
          <button
            onClick={() => setShowSubmissionForm(true)}
            disabled={templates === null || templates.length === 0}
            className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-background transition-transform hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            Start Submission
          </button>
        </div>
      </div>

      {loadError && (
        <div className="glass-card mb-4 border-error/30 p-4 text-sm text-error">{loadError}</div>
      )}

      {!submissions && !loadError && (
        <div className="flex items-center gap-2 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading eCRF data…
        </div>
      )}

      {submissions && submissions.length === 0 && (
        <div className="glass-card flex flex-col items-center gap-3 p-12 text-center">
          <ClipboardList className="h-8 w-8 text-muted-2" />
          <p className="text-sm text-muted">
            {templates && templates.length === 0
              ? 'No eCRF templates yet — create one to get started.'
              : 'No submissions yet.'}
          </p>
        </div>
      )}

      {submissions && submissions.length > 0 && (
        <div className="glass-card overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/5 text-xs uppercase tracking-wider text-muted-2">
                <th className="px-5 py-3 font-medium">Form</th>
                <th className="px-5 py-3 font-medium">Participant</th>
                <th className="px-5 py-3 font-medium">Visit</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {submissions.map((sub) => (
                <tr key={sub.id} className="border-b border-white/5 last:border-0 hover:bg-white/5">
                  <td className="px-5 py-3 text-primary">
                    <Link to={`/ecrf/${sub.id}`}>{sub.template.name}</Link>
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-muted">
                    {sub.trialPatient.patient.participantId}
                  </td>
                  <td className="px-5 py-3 text-muted">{sub.visit.name}</td>
                  <td className="px-5 py-3">
                    <StatusBadge status={sub.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showTemplateForm && (
        <Modal title="Create eCRF Template" onClose={() => setShowTemplateForm(false)}>
          <form className="space-y-4" onSubmit={handleCreateTemplate}>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">Trial</label>
              <select
                value={templateTrialId}
                onChange={(e) => setTemplateTrialId(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-surface/60 px-3.5 py-2.5 text-sm text-text focus:border-primary/40 focus:outline-none"
              >
                {trials.map((t) => (
                  <option key={t.id} value={t.id} className="bg-surface">
                    {t.trialCode} — {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">Form name</label>
              <input
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-surface/60 px-3.5 py-2.5 text-sm text-text placeholder:text-muted-2 focus:border-primary/40 focus:outline-none"
                placeholder="e.g. Vitals Assessment"
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-xs font-medium text-muted">Fields</label>
                <button
                  type="button"
                  onClick={addFieldRow}
                  className="text-xs font-medium text-primary hover:underline"
                >
                  + Add field
                </button>
              </div>
              <div className="space-y-2 max-h-64 overflow-y-auto scrollbar-thin pr-1">
                {draftFields.map((field, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <input
                      value={field.label}
                      onChange={(e) => updateFieldRow(i, { label: e.target.value })}
                      placeholder="e.g. Blood Pressure"
                      className="flex-1 rounded-lg border border-white/10 bg-surface/60 px-3 py-2 text-xs text-text placeholder:text-muted-2 focus:border-primary/40 focus:outline-none"
                    />
                    <select
                      value={field.fieldType}
                      onChange={(e) =>
                        updateFieldRow(i, { fieldType: e.target.value as ECRFFieldType })
                      }
                      className="rounded-lg border border-white/10 bg-surface/60 px-2 py-2 text-xs text-text focus:border-primary/40 focus:outline-none"
                    >
                      {FIELD_TYPES.map((t) => (
                        <option key={t} value={t} className="bg-surface">
                          {t}
                        </option>
                      ))}
                    </select>
                    <label className="flex items-center gap-1 text-[11px] text-muted whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={field.required}
                        onChange={(e) => updateFieldRow(i, { required: e.target.checked })}
                      />
                      Req.
                    </label>
                    {draftFields.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeFieldRow(i)}
                        className="text-muted-2 hover:text-error"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {templateError && (
              <p className="rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-xs text-error">
                {templateError}
              </p>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowTemplateForm(false)}
                className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-muted hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSavingTemplate}
                className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-background disabled:opacity-60"
              >
                {isSavingTemplate && <Loader2 className="h-4 w-4 animate-spin" />}
                {isSavingTemplate ? 'Creating…' : 'Create Template'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {showSubmissionForm && (
        <Modal title="Start eCRF Submission" onClose={() => setShowSubmissionForm(false)}>
          <form className="space-y-4" onSubmit={handleCreateSubmission}>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">Form template</label>
              <select
                value={submissionTemplateId}
                onChange={(e) => setSubmissionTemplateId(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-surface/60 px-3.5 py-2.5 text-sm text-text focus:border-primary/40 focus:outline-none"
              >
                {(templates ?? []).map((t) => (
                  <option key={t.id} value={t.id} className="bg-surface">
                    {t.name} ({t.trial.trialCode})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">Visit</label>
              <select
                value={submissionVisitId}
                onChange={(e) => setSubmissionVisitId(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-surface/60 px-3.5 py-2.5 text-sm text-text focus:border-primary/40 focus:outline-none"
              >
                <option value="" className="bg-surface">
                  {visits.length === 0 ? 'No visits scheduled yet' : 'Select a visit'}
                </option>
                {visits.map((v) => (
                  <option key={v.id} value={v.id} className="bg-surface">
                    {v.trialPatient.patient.participantId} — {v.name}
                  </option>
                ))}
              </select>
            </div>

            {submissionError && (
              <p className="rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-xs text-error">
                {submissionError}
              </p>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowSubmissionForm(false)}
                className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-muted hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isCreatingSubmission}
                className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-background disabled:opacity-60"
              >
                {isCreatingSubmission && <Loader2 className="h-4 w-4 animate-spin" />}
                {isCreatingSubmission ? 'Starting…' : 'Start Submission'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
