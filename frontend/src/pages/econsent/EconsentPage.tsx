import { useEffect, useState } from 'react'
import { Loader2, FileSignature } from 'lucide-react'
import * as consentService from '@/services/consentService'
import { listPatients } from '@/services/patientService'
import { getApiErrorMessage } from '@/services/authService'
import type { PatientEnrollment } from '@/types/patient'
import type { Consent } from '@/types/consent'
import { CONSENT_STATUS_LABELS } from '@/types/consent'

interface EnrollmentOption extends PatientEnrollment {
  participantId: string
}

function StatusBadge({ status }: { status: Consent['status'] }) {
  const colors: Record<Consent['status'], string> = {
    NOT_STARTED: 'bg-white/5 text-muted-2 border-white/10',
    IN_PROGRESS: 'bg-warning/10 text-warning border-warning/30',
    SIGNED: 'bg-success/10 text-success border-success/30',
    WITHDRAWN: 'bg-error/10 text-error border-error/30',
  }
  return (
    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${colors[status]}`}>
      {CONSENT_STATUS_LABELS[status]}
    </span>
  )
}

export function EconsentPage() {
  const [enrollments, setEnrollments] = useState<EnrollmentOption[]>([])
  const [selectedId, setSelectedId] = useState('')
  const [consent, setConsent] = useState<Consent | null | 'none'>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [isBusy, setIsBusy] = useState(false)

  useEffect(() => {
    listPatients()
      .then((result) => {
        const opts = result.patients.flatMap((p) =>
          p.trialEnrollments.map((e) => ({ ...e, participantId: p.participantId }))
        )
        setEnrollments(opts)
        if (opts.length > 0) setSelectedId(opts[0].id)
      })
      .catch((err) => setLoadError(getApiErrorMessage(err, 'Could not load patient enrollments')))
  }, [])

  useEffect(() => {
    if (!selectedId) return
    setConsent(null)
    consentService
      .getConsent(selectedId)
      .then(setConsent)
      .catch(() => setConsent('none'))
  }, [selectedId])

  async function handleStart() {
    setActionError(null)
    setIsBusy(true)
    try {
      const result = await consentService.startConsent(selectedId, 'v1.0')
      setConsent(result)
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Could not start consent'))
    } finally {
      setIsBusy(false)
    }
  }

  async function handleWithdraw() {
    setActionError(null)
    setIsBusy(true)
    try {
      const result = await consentService.withdrawConsent(selectedId)
      setConsent(result)
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Could not withdraw consent'))
    } finally {
      setIsBusy(false)
    }
  }

  const selectedEnrollment = enrollments.find((e) => e.id === selectedId)

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-text">eConsent</h1>
        <p className="mt-1 text-sm text-muted">
          Electronic consent workflow — educational prototype, not a legally certified consent
          process.
        </p>
      </div>

      {loadError && (
        <div className="glass-card mb-4 border-error/30 p-4 text-sm text-error">{loadError}</div>
      )}

      {enrollments.length === 0 && !loadError && (
        <div className="glass-card flex flex-col items-center gap-3 p-12 text-center">
          <FileSignature className="h-8 w-8 text-muted-2" />
          <p className="text-sm text-muted">No enrolled patients yet.</p>
        </div>
      )}

      {enrollments.length > 0 && (
        <div className="glass-card max-w-xl p-6">
          <label className="mb-1.5 block text-xs font-medium text-muted">Patient enrollment</label>
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-surface/60 px-3.5 py-2.5 text-sm text-text focus:border-primary/40 focus:outline-none"
          >
            {enrollments.map((en) => (
              <option key={en.id} value={en.id} className="bg-surface">
                {en.participantId} — {en.trial.trialCode}
              </option>
            ))}
          </select>

          <div className="mt-6 border-t border-white/5 pt-6">
            {consent === null && (
              <div className="flex items-center gap-2 text-sm text-muted">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading consent status…
              </div>
            )}

            {consent === 'none' && (
              <div>
                <p className="mb-4 text-sm text-muted">
                  No consent record exists yet for {selectedEnrollment?.participantId}.
                </p>
                <button
                  onClick={handleStart}
                  disabled={isBusy}
                  className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-background disabled:opacity-60"
                >
                  {isBusy && <Loader2 className="h-4 w-4 animate-spin" />}
                  Start Consent Workflow
                </button>
              </div>
            )}

            {consent && consent !== 'none' && (
              <div>
                <div className="mb-4 flex items-center gap-3">
                  <StatusBadge status={consent.status} />
                  <span className="text-xs text-muted-2">Document {consent.documentVersion}</span>
                </div>
                {consent.consentedAt && (
                  <p className="mb-2 text-xs text-muted">
                    Signed {new Date(consent.consentedAt).toLocaleString()}
                  </p>
                )}
                {consent.status === 'SIGNED' && (
                  <button
                    onClick={handleWithdraw}
                    disabled={isBusy}
                    className="flex items-center gap-2 rounded-xl border border-error/30 px-4 py-2.5 text-sm font-medium text-error hover:bg-error/10 disabled:opacity-60"
                  >
                    {isBusy && <Loader2 className="h-4 w-4 animate-spin" />}
                    Withdraw Consent
                  </button>
                )}
                <p className="mt-4 text-[11px] italic text-muted-2">{consent.notice}</p>
              </div>
            )}

            {actionError && (
              <p className="mt-3 rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-xs text-error">
                {actionError}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
