import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Loader2, FlaskConical, Building2, Users, CalendarClock, ClipboardCheck, FileSignature } from 'lucide-react'
import { listTrials } from '@/services/trialService'
import { listSites } from '@/services/siteService'
import { listPatients } from '@/services/patientService'
import { listVisits } from '@/services/visitService'
import { listMyAssignments } from '@/services/ecoaService'
import { getApiErrorMessage } from '@/services/authService'
import { useAuthStore } from '@/store/authStore'

function StatCard({
  icon: Icon,
  label,
  value,
  to,
}: {
  icon: typeof FlaskConical
  label: string
  value: number
  to: string
}) {
  return (
    <Link to={to} className="glass-card flex items-center gap-4 p-5 transition-transform hover:scale-[1.02]">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="font-display text-2xl font-semibold text-text">{value}</p>
        <p className="text-xs text-muted-2">{label}</p>
      </div>
    </Link>
  )
}

function StaffDashboard() {
  const [counts, setCounts] = useState<{
    trials: number
    sites: number
    patients: number
    visits: number
  } | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    Promise.all([listTrials(), listSites(), listPatients(), listVisits()])
      .then(([trials, sites, patients, visits]) => {
        setCounts({
          trials: trials.total,
          sites: sites.total,
          patients: patients.total,
          visits: visits.total,
        })
      })
      .catch((err) => setLoadError(getApiErrorMessage(err, 'Could not load dashboard data')))
  }, [])

  if (loadError) {
    return <div className="glass-card border-error/30 p-4 text-sm text-error">{loadError}</div>
  }

  if (!counts) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading dashboard…
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard icon={FlaskConical} label="Trials" value={counts.trials} to="/trials" />
      <StatCard icon={Building2} label="Sites" value={counts.sites} to="/admin/sites" />
      <StatCard icon={Users} label="Patients" value={counts.patients} to="/patients" />
      <StatCard icon={CalendarClock} label="Visits" value={counts.visits} to="/visits" />
    </div>
  )
}

function PatientDashboard() {
  const [pendingCount, setPendingCount] = useState<number | null>(null)

  useEffect(() => {
    listMyAssignments()
      .then((assignments) => setPendingCount(assignments.filter((a) => a.status !== 'COMPLETED').length))
      .catch(() => setPendingCount(0))
  }, [])

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Link to="/ecoa" className="glass-card flex items-center gap-4 p-5 transition-transform hover:scale-[1.02]">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <ClipboardCheck className="h-5 w-5" />
        </div>
        <div>
          <p className="font-display text-2xl font-semibold text-text">
            {pendingCount === null ? '…' : pendingCount}
          </p>
          <p className="text-xs text-muted-2">Pending questionnaires</p>
        </div>
      </Link>
      <Link to="/econsent" className="glass-card flex items-center gap-4 p-5 transition-transform hover:scale-[1.02]">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <FileSignature className="h-5 w-5" />
        </div>
        <div>
          <p className="font-display text-lg font-semibold text-text">eConsent</p>
          <p className="text-xs text-muted-2">View your consent status</p>
        </div>
      </Link>
    </div>
  )
}

export function DashboardPage() {
  const user = useAuthStore((s) => s.user)

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-text">
          Welcome back, {user?.firstName}
        </h1>
        <p className="mt-1 text-sm text-muted">Here's what's happening across the platform.</p>
      </div>

      {user?.role === 'PATIENT' ? <PatientDashboard /> : <StaffDashboard />}
    </div>
  )
}
