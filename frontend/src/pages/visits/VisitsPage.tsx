import { useEffect, useState, type FormEvent } from 'react'
import { Plus, Loader2, CalendarClock } from 'lucide-react'
import { listVisits, createVisit } from '@/services/visitService'
import { listPatients } from '@/services/patientService'
import { getApiErrorMessage } from '@/services/authService'
import { Modal } from '@/components/ui/Modal'
import type { Visit } from '@/types/visit'
import { VISIT_STATUS_LABELS } from '@/types/visit'
import type { PatientEnrollment } from '@/types/patient'

interface EnrollmentOption extends PatientEnrollment {
  participantId: string
}

function StatusBadge({ status }: { status: Visit['status'] }) {
  const colors: Record<Visit['status'], string> = {
    SCHEDULED: 'bg-primary/10 text-primary border-primary/30',
    IN_PROGRESS: 'bg-warning/10 text-warning border-warning/30',
    COMPLETED: 'bg-success/10 text-success border-success/30',
    MISSED: 'bg-error/10 text-error border-error/30',
    CANCELLED: 'bg-white/5 text-muted-2 border-white/10',
  }
  return (
    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${colors[status]}`}>
      {VISIT_STATUS_LABELS[status]}
    </span>
  )
}

export function VisitsPage() {
  const [visits, setVisits] = useState<Visit[] | null>(null)
  const [enrollments, setEnrollments] = useState<EnrollmentOption[]>([])
  const [loadError, setLoadError] = useState<string | null>(null)
  const [showCreate, setShowCreate] = useState(false)

  const [trialPatientId, setTrialPatientId] = useState('')
  const [name, setName] = useState('')
  const [scheduledDate, setScheduledDate] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function loadAll() {
    try {
      const [visitsResult, patientsResult] = await Promise.all([listVisits(), listPatients()])
      setVisits(visitsResult.visits)
      const opts = patientsResult.patients.flatMap((p) =>
        p.trialEnrollments.map((e) => ({ ...e, participantId: p.participantId }))
      )
      setEnrollments(opts)
      if (!trialPatientId && opts.length > 0) setTrialPatientId(opts[0].id)
      setLoadError(null)
    } catch (err) {
      setLoadError(getApiErrorMessage(err, 'Could not load visits'))
    }
  }

  useEffect(() => {
    loadAll()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function handleCreate(e: FormEvent) {
    e.preventDefault()
    setFormError(null)

    if (!trialPatientId || !name.trim() || !scheduledDate) {
      setFormError('Please fill in enrollment, visit name, and scheduled date.')
      return
    }

    setIsSubmitting(true)
    try {
      await createVisit({
        trialPatientId,
        name: name.trim(),
        scheduledDate: new Date(scheduledDate).toISOString(),
      })
      setShowCreate(false)
      setName('')
      setScheduledDate('')
      await loadAll()
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Could not schedule visit'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-text">Visit Management</h1>
          <p className="mt-1 text-sm text-muted">Scheduling and visit status tracking.</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          disabled={enrollments.length === 0}
          className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-background transition-transform hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          Schedule Visit
        </button>
      </div>

      {loadError && (
        <div className="glass-card mb-4 border-error/30 p-4 text-sm text-error">{loadError}</div>
      )}

      {!visits && !loadError && (
        <div className="flex items-center gap-2 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading visits…
        </div>
      )}

      {visits && visits.length === 0 && (
        <div className="glass-card flex flex-col items-center gap-3 p-12 text-center">
          <CalendarClock className="h-8 w-8 text-muted-2" />
          <p className="text-sm text-muted">
            {enrollments.length === 0
              ? 'No enrolled patients yet — enroll a patient in a trial first.'
              : 'No visits scheduled yet.'}
          </p>
        </div>
      )}

      {visits && visits.length > 0 && (
        <div className="glass-card overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/5 text-xs uppercase tracking-wider text-muted-2">
                <th className="px-5 py-3 font-medium">Visit</th>
                <th className="px-5 py-3 font-medium">Participant</th>
                <th className="px-5 py-3 font-medium">Trial</th>
                <th className="px-5 py-3 font-medium">Scheduled</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {visits.map((visit) => (
                <tr key={visit.id} className="border-b border-white/5 last:border-0 hover:bg-white/5">
                  <td className="px-5 py-3 text-text">{visit.name}</td>
                  <td className="px-5 py-3 font-mono text-xs text-primary">
                    {visit.trialPatient.patient.participantId}
                  </td>
                  <td className="px-5 py-3 text-muted">{visit.trialPatient.trial.trialCode}</td>
                  <td className="px-5 py-3 text-muted">
                    {new Date(visit.scheduledDate).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-3">
                    <StatusBadge status={visit.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showCreate && (
        <Modal title="Schedule Visit" onClose={() => setShowCreate(false)}>
          <form className="space-y-4" onSubmit={handleCreate}>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">Patient enrollment</label>
              <select
                value={trialPatientId}
                onChange={(e) => setTrialPatientId(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-surface/60 px-3.5 py-2.5 text-sm text-text focus:border-primary/40 focus:outline-none"
              >
                {enrollments.map((en) => (
                  <option key={en.id} value={en.id} className="bg-surface">
                    {en.participantId} — {en.trial.trialCode}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">Visit name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-surface/60 px-3.5 py-2.5 text-sm text-text placeholder:text-muted-2 focus:border-primary/40 focus:outline-none"
                placeholder="e.g. Visit 1 — Baseline"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">Scheduled date</label>
              <input
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-surface/60 px-3.5 py-2.5 text-sm text-text focus:border-primary/40 focus:outline-none"
              />
            </div>

            {formError && (
              <p className="rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-xs text-error">
                {formError}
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
                disabled={isSubmitting}
                className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-background disabled:opacity-60"
              >
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {isSubmitting ? 'Scheduling…' : 'Schedule Visit'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
