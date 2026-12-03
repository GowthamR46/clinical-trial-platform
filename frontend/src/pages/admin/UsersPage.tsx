import { useEffect, useState, type FormEvent } from 'react'
import { Plus, Loader2, Users as UsersIcon, Power } from 'lucide-react'
import * as userService from '@/services/userService'
import { getApiErrorMessage } from '@/services/authService'
import { Modal } from '@/components/ui/Modal'
import type { ManagedUser, StaffRole } from '@/types/user'
import { STAFF_ROLE_LABELS } from '@/types/user'

const STAFF_ROLES: StaffRole[] = ['ADMIN', 'TRIAL_MANAGER', 'INVESTIGATOR']

export function UsersPage() {
  const [users, setUsers] = useState<ManagedUser[] | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [busyUserId, setBusyUserId] = useState<string | null>(null)

  const [showCreate, setShowCreate] = useState(false)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<StaffRole>('INVESTIGATOR')
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function loadUsers() {
    try {
      const result = await userService.listUsers()
      setUsers(result.users)
      setLoadError(null)
    } catch (err) {
      setLoadError(getApiErrorMessage(err, 'Could not load users'))
    }
  }

  useEffect(() => {
    loadUsers()
  }, [])

  async function handleCreate(e: FormEvent) {
    e.preventDefault()
    setFormError(null)

    if (!firstName.trim() || !lastName.trim() || !email.trim() || !password) {
      setFormError('Please fill in every field.')
      return
    }

    setIsSubmitting(true)
    try {
      await userService.createStaffUser({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        password,
        role,
      })
      setShowCreate(false)
      setFirstName('')
      setLastName('')
      setEmail('')
      setPassword('')
      setRole('INVESTIGATOR')
      await loadUsers()
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Could not create user'))
    } finally {
      setIsSubmitting(false)
    }
  }

  async function toggleActive(user: ManagedUser) {
    setBusyUserId(user.id)
    try {
      await userService.setUserActive(user.id, !user.isActive)
      await loadUsers()
    } catch (err) {
      setLoadError(getApiErrorMessage(err, 'Could not update user'))
    } finally {
      setBusyUserId(null)
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-text">User Management</h1>
          <p className="mt-1 text-sm text-muted">Create and manage staff accounts.</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-background transition-transform hover:scale-[1.02]"
        >
          <Plus className="h-4 w-4" />
          New User
        </button>
      </div>

      {loadError && (
        <div className="glass-card mb-4 border-error/30 p-4 text-sm text-error">{loadError}</div>
      )}

      {!users && !loadError && (
        <div className="flex items-center gap-2 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading users…
        </div>
      )}

      {users && users.length === 0 && (
        <div className="glass-card flex flex-col items-center gap-3 p-12 text-center">
          <UsersIcon className="h-8 w-8 text-muted-2" />
          <p className="text-sm text-muted">No users yet.</p>
        </div>
      )}

      {users && users.length > 0 && (
        <div className="glass-card overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/5 text-xs uppercase tracking-wider text-muted-2">
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">Role</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-white/5 last:border-0 hover:bg-white/5">
                  <td className="px-5 py-3 text-text">
                    {u.firstName} {u.lastName}
                  </td>
                  <td className="px-5 py-3 text-muted">{u.email}</td>
                  <td className="px-5 py-3 text-muted">{u.role}</td>
                  <td className="px-5 py-3">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                        u.isActive
                          ? 'border-success/30 bg-success/10 text-success'
                          : 'border-white/10 bg-white/5 text-muted-2'
                      }`}
                    >
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => toggleActive(u)}
                      disabled={busyUserId === u.id}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-muted hover:bg-white/5 hover:text-text disabled:opacity-50"
                    >
                      {busyUserId === u.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Power className="h-3.5 w-3.5" />
                      )}
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showCreate && (
        <Modal title="Create Staff User" onClose={() => setShowCreate(false)}>
          <form className="space-y-4" onSubmit={handleCreate}>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-muted">First name</label>
                <input
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-surface/60 px-3.5 py-2.5 text-sm text-text focus:border-primary/40 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-muted">Last name</label>
                <input
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-surface/60 px-3.5 py-2.5 text-sm text-text focus:border-primary/40 focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-surface/60 px-3.5 py-2.5 text-sm text-text focus:border-primary/40 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-surface/60 px-3.5 py-2.5 text-sm text-text placeholder:text-muted-2 focus:border-primary/40 focus:outline-none"
                placeholder="At least 8 characters, 1 uppercase, 1 number"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as StaffRole)}
                className="w-full rounded-xl border border-white/10 bg-surface/60 px-3.5 py-2.5 text-sm text-text focus:border-primary/40 focus:outline-none"
              >
                {STAFF_ROLES.map((r) => (
                  <option key={r} value={r} className="bg-surface">
                    {STAFF_ROLE_LABELS[r]}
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
                {isSubmitting ? 'Creating…' : 'Create User'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
