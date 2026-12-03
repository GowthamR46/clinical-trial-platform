import { useState, type FormEvent } from 'react'
import { Loader2, Check } from 'lucide-react'
import { updateProfile, changePassword, getApiErrorMessage } from '@/services/authService'
import { useAuthStore } from '@/store/authStore'

export function SettingsPage() {
  const user = useAuthStore((s) => s.user)
  const setSession = useAuthStore((s) => s.setSession)
  const accessToken = useAuthStore((s) => s.accessToken)

  const [firstName, setFirstName] = useState(user?.firstName ?? '')
  const [lastName, setLastName] = useState(user?.lastName ?? '')
  const [profileError, setProfileError] = useState<string | null>(null)
  const [profileSaved, setProfileSaved] = useState(false)
  const [isSavingProfile, setIsSavingProfile] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [passwordSaved, setPasswordSaved] = useState(false)
  const [isSavingPassword, setIsSavingPassword] = useState(false)

  async function handleProfileSubmit(e: FormEvent) {
    e.preventDefault()
    setProfileError(null)
    setProfileSaved(false)

    if (!firstName.trim() || !lastName.trim()) {
      setProfileError('Please fill in both first and last name.')
      return
    }

    setIsSavingProfile(true)
    try {
      const updated = await updateProfile({ firstName: firstName.trim(), lastName: lastName.trim() })
      if (accessToken) setSession(updated, accessToken)
      setProfileSaved(true)
    } catch (err) {
      setProfileError(getApiErrorMessage(err, 'Could not update profile'))
    } finally {
      setIsSavingProfile(false)
    }
  }

  async function handlePasswordSubmit(e: FormEvent) {
    e.preventDefault()
    setPasswordError(null)
    setPasswordSaved(false)

    if (!currentPassword || !newPassword) {
      setPasswordError('Please fill in both password fields.')
      return
    }

    setIsSavingPassword(true)
    try {
      await changePassword({ currentPassword, newPassword })
      setCurrentPassword('')
      setNewPassword('')
      setPasswordSaved(true)
    } catch (err) {
      setPasswordError(getApiErrorMessage(err, 'Could not change password'))
    } finally {
      setIsSavingPassword(false)
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-text">Settings</h1>
        <p className="mt-1 text-sm text-muted">Account and workspace preferences.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="glass-card p-6">
          <h2 className="mb-4 font-display text-lg font-semibold text-text">Profile</h2>
          <form className="space-y-4" onSubmit={handleProfileSubmit}>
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
                value={user?.email ?? ''}
                disabled
                className="w-full rounded-xl border border-white/10 bg-surface/30 px-3.5 py-2.5 text-sm text-muted-2"
              />
            </div>

            {profileError && (
              <p className="rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-xs text-error">
                {profileError}
              </p>
            )}
            {profileSaved && (
              <p className="flex items-center gap-1.5 rounded-lg border border-success/30 bg-success/10 px-3 py-2 text-xs text-success">
                <Check className="h-3.5 w-3.5" />
                Profile updated
              </p>
            )}

            <button
              type="submit"
              disabled={isSavingProfile}
              className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-background disabled:opacity-60"
            >
              {isSavingProfile && <Loader2 className="h-4 w-4 animate-spin" />}
              {isSavingProfile ? 'Saving…' : 'Save Profile'}
            </button>
          </form>
        </div>

        <div className="glass-card p-6">
          <h2 className="mb-4 font-display text-lg font-semibold text-text">Change Password</h2>
          <form className="space-y-4" onSubmit={handlePasswordSubmit}>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">Current password</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-surface/60 px-3.5 py-2.5 text-sm text-text focus:border-primary/40 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">New password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-surface/60 px-3.5 py-2.5 text-sm text-text placeholder:text-muted-2 focus:border-primary/40 focus:outline-none"
                placeholder="At least 8 characters, 1 uppercase, 1 number"
              />
            </div>

            {passwordError && (
              <p className="rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-xs text-error">
                {passwordError}
              </p>
            )}
            {passwordSaved && (
              <p className="flex items-center gap-1.5 rounded-lg border border-success/30 bg-success/10 px-3 py-2 text-xs text-success">
                <Check className="h-3.5 w-3.5" />
                Password changed
              </p>
            )}

            <button
              type="submit"
              disabled={isSavingPassword}
              className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-background disabled:opacity-60"
            >
              {isSavingPassword && <Loader2 className="h-4 w-4 animate-spin" />}
              {isSavingPassword ? 'Updating…' : 'Change Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
