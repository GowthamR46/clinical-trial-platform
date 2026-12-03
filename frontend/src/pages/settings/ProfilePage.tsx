import { useAuthStore } from '@/store/authStore'

export function ProfilePage() {
  const user = useAuthStore((s) => s.user)

  if (!user) return null

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-text">Profile</h1>
        <p className="mt-1 text-sm text-muted">Your account details.</p>
      </div>

      <div className="glass-card max-w-lg p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-secondary text-lg font-semibold text-background">
            {user.firstName[0]}
            {user.lastName[0]}
          </div>
          <div>
            <p className="font-display text-lg font-semibold text-text">
              {user.firstName} {user.lastName}
            </p>
            <p className="text-sm text-muted-2">{user.email}</p>
          </div>
        </div>

        <dl className="mt-6 space-y-3 border-t border-white/5 pt-6 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">Role</dt>
            <dd className="text-text">{user.role}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Account status</dt>
            <dd className={user.isActive ? 'text-success' : 'text-error'}>
              {user.isActive ? 'Active' : 'Inactive'}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">User ID</dt>
            <dd className="font-mono text-xs text-muted-2">{user.id}</dd>
          </div>
        </dl>
      </div>
    </div>
  )
}
