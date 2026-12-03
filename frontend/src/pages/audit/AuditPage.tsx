import { useEffect, useState } from 'react'
import { Loader2, History } from 'lucide-react'
import { listAuditLogs } from '@/services/auditService'
import { getApiErrorMessage } from '@/services/authService'
import type { AuditLog } from '@/types/audit'

const ACTION_COLORS: Record<string, string> = {
  LOGIN: 'text-primary',
  LOGOUT: 'text-muted-2',
  CREATE: 'text-success',
  UPDATE: 'text-warning',
  DELETE: 'text-error',
  VIEW: 'text-muted-2',
  SUBMIT: 'text-primary',
  APPROVE: 'text-success',
  UPLOAD: 'text-primary',
  DOWNLOAD: 'text-muted-2',
}

export function AuditPage() {
  const [logs, setLogs] = useState<AuditLog[] | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    listAuditLogs()
      .then((result) => setLogs(result.logs))
      .catch((err) => setLoadError(getApiErrorMessage(err, 'Could not load audit trail')))
  }, [])

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-text">Audit Trail</h1>
        <p className="mt-1 text-sm text-muted">
          Chronological log of important platform events.
        </p>
      </div>

      {loadError && (
        <div className="glass-card mb-4 border-error/30 p-4 text-sm text-error">{loadError}</div>
      )}

      {!logs && !loadError && (
        <div className="flex items-center gap-2 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading audit trail…
        </div>
      )}

      {logs && logs.length === 0 && (
        <div className="glass-card flex flex-col items-center gap-3 p-12 text-center">
          <History className="h-8 w-8 text-muted-2" />
          <p className="text-sm text-muted">No audit events recorded yet.</p>
        </div>
      )}

      {logs && logs.length > 0 && (
        <div className="glass-card overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/5 text-xs uppercase tracking-wider text-muted-2">
                <th className="px-5 py-3 font-medium">Action</th>
                <th className="px-5 py-3 font-medium">Entity</th>
                <th className="px-5 py-3 font-medium">User</th>
                <th className="px-5 py-3 font-medium">When</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-b border-white/5 last:border-0 hover:bg-white/5">
                  <td className={`px-5 py-3 font-medium ${ACTION_COLORS[log.action] ?? 'text-text'}`}>
                    {log.action}
                  </td>
                  <td className="px-5 py-3 text-muted">
                    {log.entityType}
                    {log.entityId && (
                      <span className="ml-1 font-mono text-xs text-muted-2">
                        {log.entityId.slice(0, 8)}
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3 text-muted">
                    {log.user ? `${log.user.firstName} ${log.user.lastName}` : 'System'}
                  </td>
                  <td className="px-5 py-3 text-muted-2">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
