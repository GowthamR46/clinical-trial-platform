import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Loader2, ArrowLeft } from 'lucide-react'
import { getTrial } from '@/services/trialService'
import { getApiErrorMessage } from '@/services/authService'
import type { TrialDetail } from '@/types/trial'
import { TRIAL_PHASE_LABELS, TRIAL_STATUS_LABELS } from '@/types/trial'

export function TrialDetailPage() {
  const { trialId } = useParams<{ trialId: string }>()
  const navigate = useNavigate()
  const [trial, setTrial] = useState<TrialDetail | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    if (!trialId) return
    getTrial(trialId)
      .then(setTrial)
      .catch((err) => setLoadError(getApiErrorMessage(err, 'Could not load trial')))
  }, [trialId])

  if (loadError) {
    return <div className="glass-card border-error/30 p-4 text-sm text-error">{loadError}</div>
  }

  if (!trial) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading trial…
      </div>
    )
  }

  return (
    <div>
      <button
        onClick={() => navigate('/trials')}
        className="mb-4 flex items-center gap-1.5 text-sm text-muted hover:text-text"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to trials
      </button>

      <div className="mb-6 flex items-start justify-between">
        <div>
          <p className="font-mono text-xs text-primary">{trial.trialCode}</p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-text">{trial.name}</h1>
          <p className="mt-1 text-sm text-muted">{trial.sponsor}</p>
        </div>
        <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
          {TRIAL_STATUS_LABELS[trial.status]}
        </span>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="glass-card p-4">
          <p className="text-xs text-muted-2">Phase</p>
          <p className="mt-1 text-sm font-medium text-text">{TRIAL_PHASE_LABELS[trial.phase]}</p>
        </div>
        <div className="glass-card p-4">
          <p className="text-xs text-muted-2">Sites</p>
          <p className="mt-1 text-sm font-medium text-text">{trial._count.sites}</p>
        </div>
        <div className="glass-card p-4">
          <p className="text-xs text-muted-2">Patients</p>
          <p className="mt-1 text-sm font-medium text-text">{trial._count.patients}</p>
        </div>
        <div className="glass-card p-4">
          <p className="text-xs text-muted-2">Trial Manager</p>
          <p className="mt-1 text-sm font-medium text-text">
            {trial.trialManager ? `${trial.trialManager.firstName} ${trial.trialManager.lastName}` : '—'}
          </p>
        </div>
      </div>

      {trial.description && (
        <div className="glass-card mb-6 p-5">
          <p className="text-sm text-muted">{trial.description}</p>
        </div>
      )}

      <h2 className="mb-3 font-display text-lg font-semibold text-text">Sites</h2>
      {trial.sites.length === 0 ? (
        <div className="glass-card p-6 text-sm text-muted">No sites added to this trial yet.</div>
      ) : (
        <div className="glass-card overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/5 text-xs uppercase tracking-wider text-muted-2">
                <th className="px-5 py-3 font-medium">Code</th>
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Location</th>
                <th className="px-5 py-3 font-medium">Investigator</th>
                <th className="px-5 py-3 font-medium">Patients</th>
              </tr>
            </thead>
            <tbody>
              {trial.sites.map((site) => (
                <tr key={site.id} className="border-b border-white/5 last:border-0 hover:bg-white/5">
                  <td className="px-5 py-3 font-mono text-xs text-primary">{site.siteCode}</td>
                  <td className="px-5 py-3 text-text">{site.name}</td>
                  <td className="px-5 py-3 text-muted">{site.location}</td>
                  <td className="px-5 py-3 text-muted">
                    {site.investigator
                      ? `${site.investigator.user.firstName} ${site.investigator.user.lastName}`
                      : '—'}
                  </td>
                  <td className="px-5 py-3 text-muted">{site._count.trialPatients}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
