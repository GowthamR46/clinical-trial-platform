import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { PublicNav } from '@/components/layout/PublicNav'
import { ClinicalNetworkGraphic } from '@/components/dashboard/ClinicalNetworkGraphic'
import { ShieldCheck, Sparkles, Workflow } from 'lucide-react'

const stubSections = [
  { id: 'workflow', icon: Workflow, title: 'Clinical Trial Workflow', copy: 'One connected path from trial creation to reporting — detailed in Phase 1 build-out.' },
  { id: 'ai', icon: Sparkles, title: 'AI Features', copy: 'Document summarization, missing-data detection, and a natural-language analytics assistant — arriving in Phase 6.' },
  { id: 'security', icon: ShieldCheck, title: 'Security', copy: 'RBAC, JWT auth, and a full audit trail — arriving in Phase 2 and Phase 7.' },
]

export function LandingPage() {
  return (
    <>
      <PublicNav />

      <section className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 py-20 lg:grid-cols-2 lg:py-28">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            Prototype · Not a certified medical product
          </span>
          <h1 className="mt-6 font-display text-4xl font-bold leading-[1.1] tracking-tight text-text sm:text-5xl">
            AI-Powered Clinical Trial Management
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-muted">
            Connect trials, sites, investigators, patients and clinical data through
            one intelligent platform.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/register"
              className="rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-background transition-transform hover:scale-[1.02]"
            >
              Explore Platform
            </Link>
            <Link
              to="/dashboard"
              className="rounded-xl border border-white/10 bg-surface/60 px-6 py-3 text-sm font-semibold text-text transition-colors hover:bg-white/5"
            >
              View Demo
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="glass-panel mx-auto aspect-square w-full max-w-md p-6"
        >
          <ClinicalNetworkGraphic />
        </motion.div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-24">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {stubSections.map((s) => (
            <div key={s.id} id={s.id} className="glass-card p-6">
              <s.icon className="h-6 w-6 text-primary" />
              <h3 className="mt-4 font-display text-lg font-semibold text-text">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.copy}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-white/5 px-6 py-8 text-center text-xs text-muted-2">
        AI-Powered Clinical Trial Management &amp; Patient Engagement Platform — educational prototype.
      </footer>
    </>
  )
}
