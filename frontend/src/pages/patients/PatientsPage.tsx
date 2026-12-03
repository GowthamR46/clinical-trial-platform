import { useEffect, useState, type FormEvent } from 'react'
import { Plus, Loader2, Users, UserPlus } from 'lucide-react'
import { listPatients, createPatient, enrollPatient } from '@/services/patientService'
import { listTrials } from '@/services/trialService'
import { listSites } from '@/services/siteService'
import { listInvestigators } from '@/services/investigatorService'
import { getApiErrorMessage } from '@/services/authService'
import { Modal } from '@/components/ui/Modal'
import type { Patient } from '@/types/patient'
import type { Trial } from '@/types/trial'
import type { Site } from '@/types/site'
import type { Investigator } from '@/types/investigator'

export function PatientsPage() {
  const [patients, setPatients] = useState<Patient[] | null>(null)
  const [trials, setTrials] = useState<Trial[]>([])
  const [sites, setSites] = useState<Site[]>([])
  const [investigators, setInvestigators] = useState<Investigator[]>([])
  const [loadError, setLoadError] = useState<string | null>(null)

  const [showCreate, setShowCreate] = useState(false)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [createError, setCreateError] = useState<string | null>(null)
  const [isCreating, setIsCreating] = useState(false)

  const [enrollTarget, setEnrollTarget] = useState<Patient | null>(null)
  const [enrollTrialId, setEnrollTrialId] = useState('')
  const [enrollSiteId, setEnrollSiteId] = useState('')
  const [enrollInvestigatorId, setEnrollInvestigatorId] = useState('')
  const [enrollError, setEnrollError] = useState<string | null>(null)
  const [isEnrolling, setIsEnrolling] = useState(false)

  async function loadAll() {
    try {
      const [patientsResult, trialsResult, sitesResult, investigatorsResult] = await Promise.all([
        listPatients(),
        listTrials(),
        listSites(),
        listInvestigators(),
      ])
      setPatients(patientsResult.patients)
      setTrials(trialsResult.trials)
      setSites(sitesResult.sites)
      setInvestigators(investigatorsResult)
      setLoadError(null)
    } catch (err) {
      setLoadError(getApiErrorMessage(err, 'Could not load patients'))
    }
  }

  useEffect(() => {
    loadAll()
  }, [])

  async function handleCreate(e: FormEvent) {
    e.preventDefault()
    setCreateError(null)

    if (!firstName.trim() || !lastName.trim() || !email.trim() || !password) {
      setCreateError('Please fill in every field.')
      return
    }

    setIsCreating(true)
    try {
      await createPatient({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        password,
      })
      setShowCreate(false)
      setFirstName('')
      setLastName('')
      setEmail('')
      setPassword('')
      await loadAll()
    } catch (err) {
      setCreateError(getApiErrorMessage(err, 'Could not enroll patient'))
    } finally {
      setIsCreating(false)
    }
  }

  function openEnroll(patient: Patient) {
    setEnrollTarget(patient)
    setEnrollError(null)
    setEnrollTrialId(trials[0]?.id ?? '')
    setEnrollSiteId('')
    setEnrollInvestigatorId('')
  }

  const sitesForEnrollTrial = sites.filter((s) => s.trial.id === enrollTrialId)

  async function handleEnroll(e: FormEvent) {
    e.preventDefault()
    setEnrollError(null)

    if (!enrollTarget || !enrollTrialId || !enrollSiteId || !enrollInvestigatorId) {
      setEnrollError('Please select a trial, site, and investigator.')
      return
    }

    setIsEnrolling(true)
    try {
      await enrollPatient(enrollTarget.id, {
        trialId: enrollTrialId,
        siteId: enrollSiteId,
        investigatorId: enrollInvestigatorId,
      })
      setEnrollTarget(null)
      await loadAll()
    } catch (err) {
      setEnrollError(getApiErrorMessage(err, 'Could not enroll patient in trial'))
    } finally {
      setIsEnrolling(false)
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-text">Patients</h1>
          <p className="mt-1 text-sm text-muted">Patient roster and trial enrollment.</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-background transition-transform hover:scale-[1.02]"
        >
          <Plus className="h-4 w-4" />
          New Patient
        </button>
      </div>

      {loadError && (
        <div className="glass-card mb-4 border-error/30 p-4 text-sm text-error">{loadError}</div>
      )}

      {!patients && !loadError && (
        <div className="flex items-center gap-2 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading patients…
        </div>
      )}

      {patients && patients.length === 0 && (
        <div className="glass-card flex flex-col items-center gap-3 p-12 text-center">
          <Users className="h-8 w-8 text-muted-2" />
          <p className="text-sm text-muted">No patients yet.</p>
        </div>
      )}

      {patients && patients.length > 0 && (
        <div className="glass-card overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/5 text-xs uppercase tracking-wider text-muted-2">
                <th className="px-5 py-3 font-medium">Participant ID</th>
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Enrollments</th>
                <th className="px-5 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {patients.map((patient) => (
                <tr key={patient.id} className="border-b border-white/5 last:border-0 hover:bg-white/5">
                  <td className="px-5 py-3 font-mono text-xs text-primary">{patient.participantId}</td>
                  <td className="px-5 py-3 text-text">
                    {patient.user.firstName} {patient.user.lastName}
                  </td>
                  <td className="px-5 py-3 text-muted">
                    {patient.trialEnrollments.length === 0
                      ? '—'
                      : patient.trialEnrollments.map((e) => e.trial.trialCode).join(', ')}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => openEnroll(patient)}
                      disabled={trials.length === 0}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-muted hover:bg-white/5 hover:text-text disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      Enroll
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showCreate && (
        <Modal title="Enroll New Patient" onClose={() => setShowCreate(false)}>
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
              <label className="mb-1.5 block text-xs font-medium text-muted">Temporary password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-surface/60 px-3.5 py-2.5 text-sm text-text placeholder:text-muted-2 focus:border-primary/40 focus:outline-none"
                placeholder="At least 8 characters, 1 uppercase, 1 number"
              />
            </div>

            {createError && (
              <p className="rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-xs text-error">
                {createError}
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
                disabled={isCreating}
                className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-background disabled:opacity-60"
              >
                {isCreating && <Loader2 className="h-4 w-4 animate-spin" />}
                {isCreating ? 'Creating…' : 'Create Patient'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {enrollTarget && (
        <Modal
          title={`Enroll ${enrollTarget.user.firstName} ${enrollTarget.user.lastName}`}
          onClose={() => setEnrollTarget(null)}
        >
          <form className="space-y-4" onSubmit={handleEnroll}>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">Trial</label>
              <select
                value={enrollTrialId}
                onChange={(e) => {
                  setEnrollTrialId(e.target.value)
                  setEnrollSiteId('')
                }}
                className="w-full rounded-xl border border-white/10 bg-surface/60 px-3.5 py-2.5 text-sm text-text focus:border-primary/40 focus:outline-none"
              >
                {trials.map((t) => (
                  <option key={t.id} value={t.id} className="bg-surface">
                    {t.trialCode} — {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">Site</label>
              <select
                value={enrollSiteId}
                onChange={(e) => setEnrollSiteId(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-surface/60 px-3.5 py-2.5 text-sm text-text focus:border-primary/40 focus:outline-none"
              >
                <option value="" className="bg-surface">
                  {sitesForEnrollTrial.length === 0 ? 'No sites for this trial' : 'Select a site'}
                </option>
                {sitesForEnrollTrial.map((s) => (
                  <option key={s.id} value={s.id} className="bg-surface">
                    {s.siteCode} — {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">Investigator</label>
              <select
                value={enrollInvestigatorId}
                onChange={(e) => setEnrollInvestigatorId(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-surface/60 px-3.5 py-2.5 text-sm text-text focus:border-primary/40 focus:outline-none"
              >
                <option value="" className="bg-surface">
                  Select an investigator
                </option>
                {investigators.map((inv) => (
                  <option key={inv.id} value={inv.id} className="bg-surface">
                    {inv.user.firstName} {inv.user.lastName}
                  </option>
                ))}
              </select>
            </div>

            {enrollError && (
              <p className="rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-xs text-error">
                {enrollError}
              </p>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEnrollTarget(null)}
                className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-muted hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isEnrolling}
                className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-background disabled:opacity-60"
              >
                {isEnrolling && <Loader2 className="h-4 w-4 animate-spin" />}
                {isEnrolling ? 'Enrolling…' : 'Enroll'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
