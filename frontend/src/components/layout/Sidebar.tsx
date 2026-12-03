import { NavLink } from 'react-router-dom'
import { useState } from 'react'
import { ChevronsLeft, ChevronsRight, Activity } from 'lucide-react'
import { navSections } from '@/lib/navigation'
import { useAuthStore } from '@/store/authStore'
import { clsx } from 'clsx'

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const role = useAuthStore((s) => s.user?.role) ?? 'ADMIN'

  return (
    <aside
      className={clsx(
        'sticky top-0 hidden h-screen shrink-0 flex-col border-r border-white/5 bg-surface/50 backdrop-blur-xl transition-all duration-300 lg:flex',
        collapsed ? 'w-[76px]' : 'w-64'
      )}
    >
      <div className="flex h-16 items-center gap-2 px-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary shadow-[0_0_20px_rgba(56,189,248,0.4)]">
          <Activity className="h-5 w-5 text-background" />
        </div>
        {!collapsed && (
          <span className="font-display text-sm font-semibold leading-tight text-text">
            Clinical Trial<br />Platform
          </span>
        )}
      </div>

      <nav className="scrollbar-thin flex-1 overflow-y-auto px-3 py-2">
        {navSections.map((section, i) => {
          const items = section.items.filter((item) => item.roles.includes(role))
          if (items.length === 0) return null
          return (
            <div key={i} className="mb-4">
              {section.title && !collapsed && (
                <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-2">
                  {section.title}
                </p>
              )}
              <ul className="space-y-1">
                {items.map((item) => (
                  <li key={item.path}>
                    <NavLink
                      to={item.path}
                      className={({ isActive }) =>
                        clsx(
                          'flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors',
                          isActive
                            ? 'bg-primary/10 text-primary'
                            : 'text-muted hover:bg-white/5 hover:text-text'
                        )
                      }
                    >
                      <item.icon className="h-[18px] w-[18px] shrink-0" />
                      {!collapsed && <span>{item.label}</span>}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </nav>

      <button
        onClick={() => setCollapsed((c) => !c)}
        className="flex items-center justify-center gap-2 border-t border-white/5 px-4 py-3 text-xs text-muted hover:text-text"
      >
        {collapsed ? <ChevronsRight className="h-4 w-4" /> : <ChevronsLeft className="h-4 w-4" />}
        {!collapsed && 'Collapse'}
      </button>
    </aside>
  )
}
