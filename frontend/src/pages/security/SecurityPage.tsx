import { useEffect, useState } from 'react'
import { Loader2, ShieldCheck, Check, X } from 'lucide-react'
import { listUsers } from '@/services/userService'
import { listAuditLogs } from '@/services/auditService'
import { getApiErrorMessage } from '@/services/authService'
import type { ManagedUser } from '@/types/user'
import type { AuditLog } from '@/types/audit'

type Role = 'ADMIN' | 'TRIAL_MANAGER' | 'INVESTIGATOR' | 'PATIENT'
const ROLES: Role[] = ['ADMIN', 'TRIAL_MANAGER', 'INVESTIGATOR', 'PATIENT']

// Reflects the actual requireRole(...) checks enforced in the backend
// routers — not an editable/fake toggle grid, since roles are a fixed
// enum rather than a dynamically configurable permission system.
const PERMISSION_MATRIX: Array<{ feature: string; roles: Role[] }> = [
  { feature: 'Manage users', roles: ['ADMIN'] },
  { feature: 'View audit trail', roles: ['ADMIN', 'TRIAL_MANAGER'] },
  { feature: 'Create/edit trials', roles: ['ADMIN', 'TRIAL_MANAGER'] },
  { feature: 'Archive trials', roles: ['ADMIN'] },
  { feature: 'Create/edit sites', roles: ['ADMIN', 'TRIAL_MANAGER'] },
  { feature: 'Manage investigators', roles: ['ADMIN'] },
  { feature: 'Enroll / manage patients', roles: ['ADMIN', 'TRIAL_MANAGER', 'INVESTIGATOR'] },
  { feature: 'Schedule visits', roles: ['ADMIN', 'TRIAL_MANAGER', 'INVESTIGATOR'] },
  { feature: 'Author eCRF templates', roles: ['ADMIN', 'TRIAL_MANAGER'] },
  { feature: 'Fill / submit eCRF', roles: ['ADMIN', 'TRIAL_MANAGER', 'INVESTIGATOR'] },
  { feature: 'Review eCRF', roles: ['ADMIN', 'TRIAL_MANAGER'] },
  { feature: 'Start eConsent', roles: ['ADMIN', 'TRIAL_MANAGER', 'INVESTIGATOR'] },
  { feature: 'Sign own consent', roles: ['PATIENT'] },
  { feature: 'Author questionnaires', roles: ['ADMIN', 'TRIAL_MANAGER'] },
  { feature: 'Answer eCOA', roles: ['PATIENT'] },
  { feature: 'Upload documents', roles: ['ADMIN', 'TRIAL_MANAGER', 'INVESTIGATOR'] },
  { feature: 'Approve / delete documents', roles: ['ADMIN', 'TRIAL_MANAGER'] },
  { feature: 'View monitoring & reports', roles: ['ADMIN', 'TRIAL_MANAGER', 'INVESTIGATOR'] },
]

const AUTH_ACTIONS = new Set(['LOGIN', 'LOGOUT'])

export function SecurityPage() {
  const [users, setUsers] = useState<ManagedUser[] | null>(null)
  const [authEvents, setAuthEvents] = useState<AuditLog[]>([])
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    Promise.all([listUsers(), listAuditLogs()])
      .then(([usersResult, auditResult]) => {
        setUsers(usersResult.users)
        setAuthEvents(auditResult.logs.filter((l) => AUTH_ACTIONS.has(l.action)).slice(0, 10))
      })
      .catch((err) => setLoadError(getApiErrorMessage(err, 'Could not load security data')))
  }, [])

  const roleCounts = ROLES.map((role) => {
    const roleUsers = users?.filter((u) => u.role === role) ?? []
    return {
      role,
      total: roleUsers.length,
      active: roleUsers.filter((u) => u.isActive).length,
    }
  })

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-text">Security</h1>
        <p className="mt-1 text-sm text-muted">Access controls and account status.</p>
      </div>

      {loadError && (
        <div className="glass-card mb-4 border-error/30 p-4 text-sm text-error">{loadError}</div>
      )}

      {!users && !loadError && (
        <div className="flex items-center gap-2 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading security data…
        </div>
      )}

      {users && (
        <>
          <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {roleCounts.map(({ role, total, active }) => (
              <div key={role} className="glass-card p-4">
                <p className="text-xs text-muted-2">{role.replace('_', ' ')}</p>
                <p className="mt-1 font-display text-2xl font-semibold text-text">{active}</p>
                <p className="text-[11px] text-muted-2">of {total} active</p>
              </div>
            ))}
          </div>

          <h2 className="mb-3 font-display text-lg font-semibold text-text">Permission Matrix</h2>
          <div className="glass-card mb-6 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/5 text-xs uppercase tracking-wider text-muted-2">
                  <th className="px-5 py-3 font-medium">Feature</th>
                  {ROLES.map((r) => (
                    <th key={r} className="px-3 py-3 text-center font-medium">
                      {r.replace('_', ' ')}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PERMISSION_MATRIX.map((row) => (
                  <tr key={row.feature} className="border-b border-white/5 last:border-0 hover:bg-white/5">
                    <td className="px-5 py-2.5 text-muted">{row.feature}</td>
                    {ROLES.map((r) => (
                      <td key={r} className="px-3 py-2.5 text-center">
                        {row.roles.includes(r) ? (
                          <Check className="mx-auto h-4 w-4 text-success" />
                        ) : (
                          <X className="mx-auto h-4 w-4 text-muted-2/40" />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className="mb-3 font-display text-lg font-semibold text-text">Recent Authentication Activity</h2>
          {authEvents.length === 0 ? (
            <div className="glass-card flex flex-col items-center gap-3 p-10 text-center">
              <ShieldCheck className="h-8 w-8 text-muted-2" />
              <p className="text-sm text-muted">No login/logout events recorded yet.</p>
            </div>
          ) : (
            <div className="glass-card divide-y divide-white/5">
              {authEvents.map((event) => (
                <div key={event.id} className="flex items-center justify-between px-5 py-3 text-sm">
                  <span className={event.action === 'LOGIN' ? 'text-success' : 'text-muted-2'}>
                    {event.action}
                  </span>
                  <span className="text-muted">
                    {event.user ? `${event.user.firstName} ${event.user.lastName}` : 'Unknown'}
                  </span>
                  <span className="text-xs text-muted-2">{new Date(event.createdAt).toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
