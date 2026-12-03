import { useEffect, useState, type FormEvent } from 'react'
import { Plus, Loader2, Building2 } from 'lucide-react'
import { listSites, createSite } from '@/services/siteService'
import { listTrials } from '@/services/trialService'
import { listInvestigators } from '@/services/investigatorService'
import { getApiErrorMessage } from '@/services/authService'
import { Modal } from '@/components/ui/Modal'
import { useAuthStore } from '@/store/authStore'
import type { Site } from '@/types/site'
import { SITE_STATUS_LABELS } from '@/types/site'
import type { Trial } from '@/types/trial'
import type { Investigator } from '@/types/investigator'

function StatusBadge({ status }: { status: Site['status'] }) {
  const colors: Record<Site['status'], string> = {
    ACTIVE: 'bg-success/10 text-success border-success/30',
    INACTIVE: 'bg-white/5 text-muted-2 border-white/10',
    PENDING_ACTIVATION: 'bg-warning/10 text-warning border-warning/30',
  }
  return (
    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${colors[status]}`}>
      {SITE_STATUS_LABELS[status]}
    </span>
  )
}

export function SitesPage() {
  const role = useAuthStore((s) => s.user?.role)
  const canCreate = role === 'ADMIN' || role === 'TRIAL_MANAGER'

  const [sites, setSites] = useState<Site[] | null>(null)
  const [trials, setTrials] = useState<Trial[]>([])
  const [investigators, setInvestigators] = useState<Investigator[]>([])
  const [loadError, setLoadError] = useState<string | null>(null)
  const [showCreate, setShowCreate] = useState(false)

  const [name, setName] = useState('')
  const [location, setLocation] = useState('')
  const [trialId, setTrialId] = useState('')
  const [investigatorId, setInvestigatorId] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function loadAll() {
    try {
      const [sitesResult, trialsResult, investigatorsResult] = await Promise.all([
        listSites(),
        listTrials(),
        listInvestigators(),
      ])
      setSites(sitesResult.sites)
      setTrials(trialsResult.trials)
      setInvestigators(investigatorsResult)
      if (!trialId && trialsResult.trials.length > 0) {
        setTrialId(trialsResult.trials[0].id)
      }
      setLoadError(null)
    } catch (err) {
      setLoadError(getApiErrorMessage(err, 'Could not load sites'))
    }
  }

  useEffect(() => {
    loadAll()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function handleCreate(e: FormEvent) {
    e.preventDefault()
    setFormError(null)

    if (!name.trim() || !location.trim() || !trialId) {
      setFormError('Please fill in site name, location, and trial.')
      return
    }

    setIsSubmitting(true)
    try {
      await createSite({
        trialId,
        name: name.trim(),
        location: location.trim(),
        investigatorId: investigatorId || undefined,
      })
      setShowCreate(false)
      setName('')
      setLocation('')
      setInvestigatorId('')
      await loadAll()
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Could not create site'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-text">Sites</h1>
          <p className="mt-1 text-sm text-muted">Manage trial sites and investigator assignments.</p>
        </div>
        {canCreate && (
          <button
            onClick={() => setShowCreate(true)}
            disabled={trials.length === 0}
            className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-background transition-transform hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            New Site
          </button>
        )}
      </div>

      {loadError && (
        <div className="glass-card mb-4 border-error/30 p-4 text-sm text-error">{loadError}</div>
      )}

      {!sites && !loadError && (
        <div className="flex items-center gap-2 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading sites…
        </div>
      )}

      {sites && sites.length === 0 && (
        <div className="glass-card flex flex-col items-center gap-3 p-12 text-center">
          <Building2 className="h-8 w-8 text-muted-2" />
          <p className="text-sm text-muted">No sites yet.</p>
        </div>
      )}

      {sites && sites.length > 0 && (
        <div className="glass-card overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/5 text-xs uppercase tracking-wider text-muted-2">
                <th className="px-5 py-3 font-medium">Code</th>
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Location</th>
                <th className="px-5 py-3 font-medium">Trial</th>
                <th className="px-5 py-3 font-medium">Investigator</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Patients</th>
              </tr>
            </thead>
            <tbody>
              {sites.map((site) => (
                <tr key={site.id} className="border-b border-white/5 last:border-0 hover:bg-white/5">
                  <td className="px-5 py-3 font-mono text-xs text-primary">{site.siteCode}</td>
                  <td className="px-5 py-3 text-text">{site.name}</td>
                  <td className="px-5 py-3 text-muted">{site.location}</td>
                  <td className="px-5 py-3 text-muted">{site.trial.trialCode}</td>
                  <td className="px-5 py-3 text-muted">
                    {site.investigator
                      ? `${site.investigator.user.firstName} ${site.investigator.user.lastName}`
                      : '—'}
                  </td>
                  <td className="px-5 py-3">
                    <StatusBadge status={site.status} />
                  </td>
                  <td className="px-5 py-3 text-muted">{site._count.trialPatients}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showCreate && (
        <Modal title="Create Site" onClose={() => setShowCreate(false)}>
          <form className="space-y-4" onSubmit={handleCreate}>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">Trial</label>
              <select
                value={trialId}
                onChange={(e) => setTrialId(e.target.value)}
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
              <label className="mb-1.5 block text-xs font-medium text-muted">Site name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-surface/60 px-3.5 py-2.5 text-sm text-text placeholder:text-muted-2 focus:border-primary/40 focus:outline-none"
                placeholder="e.g. Chennai Research Center"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">Location</label>
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-surface/60 px-3.5 py-2.5 text-sm text-text placeholder:text-muted-2 focus:border-primary/40 focus:outline-none"
                placeholder="e.g. Chennai, Tamil Nadu"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">
                Investigator <span className="text-muted-2">(optional)</span>
              </label>
              <select
                value={investigatorId}
                onChange={(e) => setInvestigatorId(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-surface/60 px-3.5 py-2.5 text-sm text-text focus:border-primary/40 focus:outline-none"
              >
                <option value="" className="bg-surface">
                  Unassigned
                </option>
                {investigators.map((inv) => (
                  <option key={inv.id} value={inv.id} className="bg-surface">
                    {inv.user.firstName} {inv.user.lastName}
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
                {isSubmitting ? 'Creating…' : 'Create Site'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
