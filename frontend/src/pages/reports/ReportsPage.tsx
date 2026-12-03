import { useEffect, useState } from 'react'
import { Loader2, BarChart3 } from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { getReportsSummary } from '@/services/reportService'
import { getApiErrorMessage } from '@/services/authService'
import type { ReportsSummary } from '@/types/report'

const STATUS_COLORS: Record<string, string> = {
  SCHEDULED: '#38BDF8',
  IN_PROGRESS: '#F59E0B',
  COMPLETED: '#22C55E',
  MISSED: '#EF4444',
  CANCELLED: '#64748B',
  DRAFT: '#64748B',
  SUBMITTED: '#F59E0B',
  REVIEWED: '#22C55E',
  PENDING_REVIEW: '#F59E0B',
  APPROVED: '#22C55E',
  ARCHIVED: '#64748B',
  PENDING: '#38BDF8',
  OVERDUE: '#EF4444',
  NOT_STARTED: '#64748B',
  SIGNED: '#22C55E',
  WITHDRAWN: '#EF4444',
}

function BreakdownCard({ title, breakdown }: { title: string; breakdown: Record<string, number> }) {
  const entries = Object.entries(breakdown)
  const total = entries.reduce((sum, [, count]) => sum + count, 0)

  return (
    <div className="glass-card p-5">
      <p className="mb-4 text-sm font-semibold text-text">{title}</p>
      {total === 0 ? (
        <p className="text-xs text-muted-2">No data yet.</p>
      ) : (
        <div className="space-y-2.5">
          {entries.map(([status, count]) => (
            <div key={status}>
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="text-muted">{status.replace(/_/g, ' ')}</span>
                <span className="text-muted-2">{count}</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-white/5">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${(count / total) * 100}%`,
                    backgroundColor: STATUS_COLORS[status] ?? '#38BDF8',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function ReportsPage() {
  const [summary, setSummary] = useState<ReportsSummary | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    getReportsSummary()
      .then(setSummary)
      .catch((err) => setLoadError(getApiErrorMessage(err, 'Could not load reports')))
  }, [])

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-text">Reports</h1>
        <p className="mt-1 text-sm text-muted">Centralized analytics across all trials.</p>
      </div>

      {loadError && (
        <div className="glass-card mb-4 border-error/30 p-4 text-sm text-error">{loadError}</div>
      )}

      {!summary && !loadError && (
        <div className="flex items-center gap-2 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading reports…
        </div>
      )}

      {summary && summary.trialEnrollment.length === 0 && (
        <div className="glass-card flex flex-col items-center gap-3 p-12 text-center">
          <BarChart3 className="h-8 w-8 text-muted-2" />
          <p className="text-sm text-muted">No trial data yet.</p>
        </div>
      )}

      {summary && summary.trialEnrollment.length > 0 && (
        <>
          <div className="glass-card mb-6 p-5">
            <p className="mb-4 text-sm font-semibold text-text">Patients Enrolled by Trial</p>
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer>
                <BarChart data={summary.trialEnrollment}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="trialCode" stroke="#64748B" fontSize={12} />
                  <YAxis stroke="#64748B" fontSize={12} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      background: '#0D1B2A',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                    labelStyle={{ color: '#F8FAFC' }}
                  />
                  <Bar dataKey="patients" fill="#38BDF8" radius={[4, 4, 0, 0]} name="Patients" />
                  <Bar dataKey="sites" fill="#6366F1" radius={[4, 4, 0, 0]} name="Sites" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <BreakdownCard title="Visit Status" breakdown={summary.visitStatusBreakdown} />
            <BreakdownCard title="eCRF Status" breakdown={summary.ecrfStatusBreakdown} />
            <BreakdownCard title="Document Status" breakdown={summary.documentStatusBreakdown} />
            <BreakdownCard
              title="Questionnaire Assignments"
              breakdown={summary.questionnaireStatusBreakdown}
            />
            <BreakdownCard title="Consent Status" breakdown={summary.consentStatusBreakdown} />
          </div>
        </>
      )}
    </div>
  )
}
