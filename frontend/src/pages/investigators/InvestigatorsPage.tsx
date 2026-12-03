import { useEffect, useState } from 'react'
import { Loader2, Stethoscope } from 'lucide-react'
import { listInvestigators } from '@/services/investigatorService'
import { getApiErrorMessage } from '@/services/authService'
import type { Investigator } from '@/types/investigator'

export function InvestigatorsPage() {
  const [investigators, setInvestigators] = useState<Investigator[] | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    listInvestigators()
      .then(setInvestigators)
      .catch((err) => setLoadError(getApiErrorMessage(err, 'Could not load investigators')))
  }, [])

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-text">Investigators</h1>
        <p className="mt-1 text-sm text-muted">Investigator directory and site assignments.</p>
      </div>

      {loadError && (
        <div className="glass-card mb-4 border-error/30 p-4 text-sm text-error">{loadError}</div>
      )}

      {!investigators && !loadError && (
        <div className="flex items-center gap-2 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading investigators…
        </div>
      )}

      {investigators && investigators.length === 0 && (
        <div className="glass-card flex flex-col items-center gap-3 p-12 text-center">
          <Stethoscope className="h-8 w-8 text-muted-2" />
          <p className="text-sm text-muted">No investigators yet.</p>
        </div>
      )}

      {investigators && investigators.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {investigators.map((inv) => (
            <div key={inv.id} className="glass-card p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary text-sm font-semibold text-background">
                  {inv.user.firstName[0]}
                  {inv.user.lastName[0]}
                </div>
                <div>
                  <p className="text-sm font-semibold text-text">
                    {inv.user.firstName} {inv.user.lastName}
                  </p>
                  <p className="text-xs text-muted-2">{inv.user.email}</p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-center">
                <div className="rounded-lg bg-white/5 py-2">
                  <p className="text-lg font-semibold text-text">{inv.sites.length}</p>
                  <p className="text-[11px] text-muted-2">Sites</p>
                </div>
                <div className="rounded-lg bg-white/5 py-2">
                  <p className="text-lg font-semibold text-text">{inv._count.trialPatients}</p>
                  <p className="text-[11px] text-muted-2">Patients</p>
                </div>
              </div>

              {inv.department && (
                <p className="mt-3 text-xs text-muted">Department: {inv.department}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
