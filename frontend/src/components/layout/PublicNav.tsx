import { Link } from 'react-router-dom'
import { Activity } from 'lucide-react'

export function PublicNav() {
  return (
    <header className="sticky top-0 z-30 border-b border-white/5 bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-secondary shadow-[0_0_16px_rgba(56,189,248,0.4)]">
            <Activity className="h-4 w-4 text-background" />
          </div>
          <span className="font-display text-sm font-semibold tracking-tight text-text">
            CT Platform
          </span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm text-muted md:flex">
          <a href="#workflow" className="hover:text-text">Workflow</a>
          <a href="#ai" className="hover:text-text">AI</a>
          <a href="#security" className="hover:text-text">Security</a>
        </nav>

        <div className="flex items-center gap-3">
          <Link to="/login" className="text-sm font-medium text-muted hover:text-text">
            Log in
          </Link>
          <Link
            to="/register"
            className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-background transition-transform hover:scale-[1.02]"
          >
            Explore Platform
          </Link>
        </div>
      </div>
    </header>
  )
}
