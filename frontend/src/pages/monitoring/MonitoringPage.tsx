import { useEffect, useState } from 'react'
import { Loader2, Activity, AlertTriangle } from 'lucide-react'
import { getMonitoringSummary } from '@/services/monitoringService'
import { getApiErrorMessage } from '@/services/authService'
import type { MonitoringSummary, IssuePriority } from '@/types/monitoring'

const PRIORITY_STYLES: Record<IssuePriority, string> = {
  HIGH: 'border-error/30 bg-error/10 text-error',
  MEDIUM: 'border-warning/30 bg-warning/10 text-warning',
  LOW: 'border-muted-2/30 bg-white/5 text-muted-2',
}

function healthColor(pct: number): string {
  if (pct >= 90) return '#22C55E'
  if (pct >= 70) return '#F59E0B'
  return '#EF4444'
}

export function MonitoringPage() {
  const [summary, setSummary] = useState<MonitoringSummary | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    getMonitoringSummary()
      .then(setSummary)
      .catch((err) => setLoadError(getApiErrorMessage(err, 'Could not load monitoring data')))
  }, [])

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-text">Monitoring</h1>
        <p className="mt-1 text-sm text-muted">Trial-site monitoring and data health.</p>
      </div>

      {loadError && (
        <div className="glass-card mb-4 border-error/30 p-4 text-sm text-error">{loadError}</div>
      )}

      {!summary && !loadError && (
        <div className="flex items-center gap-2 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading monitoring data…
        </div>
      )}

      {summary && (
        <>
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="glass-card p-5">
              <p className="text-xs text-muted-2">Data Health</p>
              <p
                className="mt-1 font-display text-3xl font-bold"
                style={{ color: healthColor(summary.dataHealth.percentage) }}
              >
                {summary.dataHealth.percentage}%
              </p>
              <p className="mt-1 text-[11px] text-muted-2">
                {summary.dataHealth.missingRequiredFields} of {summary.dataHealth.totalRequiredFields}{' '}
                required fields missing
              </p>
            </div>
            <div className="glass-card p-5">
              <p className="text-xs text-muted-2">High Priority</p>
              <p className="mt-1 font-display text-3xl font-bold text-error">
                {summary.issueCounts.high}
              </p>
            </div>
            <div className="glass-card p-5">
              <p className="text-xs text-muted-2">Medium Priority</p>
              <p className="mt-1 font-display text-3xl font-bold text-warning">
                {summary.issueCounts.medium}
              </p>
            </div>
            <div className="glass-card p-5">
              <p className="text-xs text-muted-2">Low Priority</p>
              <p className="mt-1 font-display text-3xl font-bold text-muted-2">
                {summary.issueCounts.low}
              </p>
            </div>
          </div>

          <h2 className="mb-3 font-display text-lg font-semibold text-text">Site Performance</h2>
          {summary.siteHealth.length === 0 ? (
            <div className="glass-card mb-6 flex flex-col items-center gap-3 p-10 text-center">
              <Activity className="h-8 w-8 text-muted-2" />
              <p className="text-sm text-muted">No sites yet.</p>
            </div>
          ) : (
            <div className="glass-card mb-6 overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/5 text-xs uppercase tracking-wider text-muted-2">
                    <th className="px-5 py-3 font-medium">Site</th>
                    <th className="px-5 py-3 font-medium">Trial</th>
                    <th className="px-5 py-3 font-medium">Patients</th>
                    <th className="px-5 py-3 font-medium">Visit Completion</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.siteHealth.map((site) => (
                    <tr key={site.siteCode} className="border-b border-white/5 last:border-0 hover:bg-white/5">
                      <td className="px-5 py-3 text-text">
                        {site.name} <span className="font-mono text-xs text-primary">({site.siteCode})</span>
                      </td>
                      <td className="px-5 py-3 text-muted">{site.trialCode}</td>
                      <td className="px-5 py-3 text-muted">{site.patients}</td>
                      <td className="px-5 py-3">
                        {site.completionRate === null ? (
                          <span className="text-muted-2">No visits yet</span>
                        ) : (
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 w-24 overflow-hidden rounded-full bg-white/5">
                              <div
                                className="h-full rounded-full"
                                style={{
                                  width: `${site.completionRate}%`,
                                  backgroundColor: healthColor(site.completionRate),
                                }}
                              />
                            </div>
                            <span className="text-xs text-muted-2">
                              {site.visitsCompleted}/{site.visitsTotal}
                            </span>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <h2 className="mb-3 font-display text-lg font-semibold text-text">Detected Issues</h2>
          {summary.issues.length === 0 ? (
            <div className="glass-card flex flex-col items-center gap-3 p-10 text-center">
              <AlertTriangle className="h-8 w-8 text-success" />
              <p className="text-sm text-muted">No issues detected — everything looks healthy.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {summary.issues.map((issue, i) => (
                <div
                  key={i}
                  className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm ${PRIORITY_STYLES[issue.priority]}`}
                >
                  <span>{issue.description}</span>
                  <span className="ml-3 shrink-0 rounded-full bg-black/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide">
                    {issue.priority}
                  </span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
