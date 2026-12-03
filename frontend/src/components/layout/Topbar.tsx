import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, Search, ChevronDown, LogOut } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { logout as logoutRequest } from '@/services/authService'

export function Topbar() {
  const user = useAuthStore((s) => s.user)
  const clearSession = useAuthStore((s) => s.logout)
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  async function handleLogout() {
    setMenuOpen(false)
    await logoutRequest()
    clearSession()
    navigate('/login', { replace: true })
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b border-white/5 bg-background/70 px-4 backdrop-blur-xl sm:px-6">
      <div className="relative hidden max-w-sm flex-1 sm:block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-2" />
        <input
          type="text"
          placeholder="Search trials, patients, sites…"
          className="w-full rounded-xl border border-white/10 bg-surface/60 py-2 pl-9 pr-3 text-sm text-text placeholder:text-muted-2 focus:border-primary/40 focus:outline-none"
        />
      </div>

      <div className="ml-auto flex items-center gap-3">
        <button
          aria-label="Notifications"
          className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-surface/60 text-muted hover:text-text"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-error" />
        </button>

        <div className="relative">
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-surface/60 py-1.5 pl-1.5 pr-3"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-secondary text-xs font-semibold text-background">
              {(user?.firstName?.[0] ?? 'U') + (user?.lastName?.[0] ?? '')}
            </div>
            <div className="hidden text-left sm:block">
              <p className="text-xs font-medium leading-tight text-text">
                {user ? `${user.firstName} ${user.lastName}` : 'Guest User'}
              </p>
              <p className="text-[11px] leading-tight text-muted-2">{user?.role ?? ''}</p>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-muted-2" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-full mt-2 w-40 rounded-xl border border-white/10 bg-surface shadow-xl">
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm text-text hover:bg-white/5"
              >
                <LogOut className="h-4 w-4" />
                Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
