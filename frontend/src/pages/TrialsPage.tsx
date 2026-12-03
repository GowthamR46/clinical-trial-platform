import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Loader2, FlaskConical } from 'lucide-react'
import { listTrials, createTrial } from '@/services/trialService'
import { getApiErrorMessage } from '@/services/authService'
import { Modal } from '@/components/ui/Modal'
import { useAuthStore } from '@/store/authStore'
import type { Trial, TrialPhase } from '@/types/trial'
import { TRIAL_PHASE_LABELS, TRIAL_STATUS_LABELS } from '@/types/trial'

const PHASES: TrialPhase[] = ['PHASE_1', 'PHASE_2', 'PHASE_3', 'PHASE_4']

function StatusBadge({ status }: { status: Trial['status'] }) {
  const colors: Record<Trial['status'], string> = {
    PLANNED: 'bg-muted-2/10 text-muted border-muted-2/30',
    ACTIVE: 'bg-success/10 text-success border-success/30',
    PAUSED: 'bg-warning/10 text-warning border-warning/30',
    COMPLETED: 'bg-primary/10 text-primary border-primary/30',
    ARCHIVED: 'bg-white/5 text-muted-2 border-white/10',
  }
  return (
    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${colors[status]}`}>
      {TRIAL_STATUS_LABELS[status]}
    </span>
  )
}

export function TrialsPage() {
  const role = useAuthStore((s) => s.user?.role)
  const canCreate = role === 'ADMIN' || role === 'TRIAL_MANAGER'

  const [trials, setTrials] = useState<Trial[] | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [showCreate, setShowCreate] = useState(false)

  const [name, setName] = useState('')
  const [sponsor, setSponsor] = useState('')
  const [phase, setPhase] = useState<TrialPhase>('PHASE_1')
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function loadTrials() {
    try {
      const result = await listTrials()
      setTrials(result.trials)
      setLoadError(null)
    } catch (err) {
      setLoadError(getApiErrorMessage(err, 'Could not load trials'))
    }
  }

  useEffect(() => {
    loadTrials()
  }, [])

  async function handleCreate(e: FormEvent) {
    e.preventDefault()
    setFormError(null)

    if (!name.trim() || !sponsor.trim()) {
      setFormError('Please fill in both trial name and sponsor.')
      return
    }

    setIsSubmitting(true)
    try {
      await createTrial({ name: name.trim(), sponsor: sponsor.trim(), phase })
      setShowCreate(false)
      setName('')
      setSponsor('')
      setPhase('PHASE_1')
      await loadTrials()
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Could not create trial'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-text">Clinical Trials</h1>
          <p className="mt-1 text-sm text-muted">Browse and manage clinical trials.</p>
        </div>
        {canCreate && (
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-background transition-transform hover:scale-[1.02]"
          >
            <Plus className="h-4 w-4" />
            New Trial
          </button>
        )}
      </div>

      {loadError && (
        <div className="glass-card mb-4 border-error/30 p-4 text-sm text-error">{loadError}</div>
      )}

      {!trials && !loadError && (
        <div className="flex items-center gap-2 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading trials…
        </div>
      )}

      {trials && trials.length === 0 && (
        <div className="glass-card flex flex-col items-center gap-3 p-12 text-center">
          <FlaskConical className="h-8 w-8 text-muted-2" />
          <p className="text-sm text-muted">No trials yet.</p>
        </div>
      )}

      {trials && trials.length > 0 && (
        <div className="glass-card overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/5 text-xs uppercase tracking-wider text-muted-2">
                <th className="px-5 py-3 font-medium">Code</th>
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Sponsor</th>
                <th className="px-5 py-3 font-medium">Phase</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Sites</th>
                <th className="px-5 py-3 font-medium">Patients</th>
              </tr>
            </thead>
            <tbody>
              {trials.map((trial) => (
                <tr key={trial.id} className="border-b border-white/5 last:border-0 hover:bg-white/5">
                  <td className="px-5 py-3 font-mono text-xs text-primary">
                    <Link to={`/trials/${trial.id}`}>{trial.trialCode}</Link>
                  </td>
                  <td className="px-5 py-3 text-text">{trial.name}</td>
                  <td className="px-5 py-3 text-muted">{trial.sponsor}</td>
                  <td className="px-5 py-3 text-muted">{TRIAL_PHASE_LABELS[trial.phase]}</td>
                  <td className="px-5 py-3">
                    <StatusBadge status={trial.status} />
                  </td>
                  <td className="px-5 py-3 text-muted">{trial._count.sites}</td>
                  <td className="px-5 py-3 text-muted">{trial._count.patients}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showCreate && (
        <Modal title="Create Trial" onClose={() => setShowCreate(false)}>
          <form className="space-y-4" onSubmit={handleCreate}>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">Trial name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-surface/60 px-3.5 py-2.5 text-sm text-text placeholder:text-muted-2 focus:border-primary/40 focus:outline-none"
                placeholder="e.g. Diabetes Prevention Study"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">Sponsor</label>
              <input
                value={sponsor}
                onChange={(e) => setSponsor(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-surface/60 px-3.5 py-2.5 text-sm text-text placeholder:text-muted-2 focus:border-primary/40 focus:outline-none"
                placeholder="e.g. Fictional Pharma Sciences"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">Phase</label>
              <select
                value={phase}
                onChange={(e) => setPhase(e.target.value as TrialPhase)}
                className="w-full rounded-xl border border-white/10 bg-surface/60 px-3.5 py-2.5 text-sm text-text focus:border-primary/40 focus:outline-none"
              >
                {PHASES.map((p) => (
                  <option key={p} value={p} className="bg-surface">
                    {TRIAL_PHASE_LABELS[p]}
                  </option>
                ))}
              </select>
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
                {isSubmitting ? 'Creating…' : 'Create Trial'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
