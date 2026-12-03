import { Routes, Route } from 'react-router-dom'
import { PublicLayout } from '@/layouts/PublicLayout'
import { AppLayout } from '@/layouts/AppLayout'
import { ProtectedRoute } from '@/components/security/ProtectedRoute'

import { LandingPage } from '@/pages/LandingPage'
import { LoginPage } from '@/pages/LoginPage'
import { RegisterPage } from '@/pages/RegisterPage'
import { NotFoundPage } from '@/pages/NotFoundPage'

import { DashboardPage } from '@/pages/DashboardPage'
import { UsersPage } from '@/pages/admin/UsersPage'
import { TrialsPage as AdminTrialsPage } from '@/pages/admin/TrialsPage'
import { SitesPage } from '@/pages/admin/SitesPage'
import { TrialsPage } from '@/pages/TrialsPage'
import { TrialDetailPage } from '@/pages/TrialDetailPage'
import { InvestigatorsPage } from '@/pages/investigators/InvestigatorsPage'
import { PatientsPage } from '@/pages/patients/PatientsPage'
import { PatientDetailPage } from '@/pages/patients/PatientDetailPage'
import { VisitsPage } from '@/pages/visits/VisitsPage'
import { EcrfListPage } from '@/pages/ecrf/EcrfListPage'
import { EcrfDetailPage } from '@/pages/ecrf/EcrfDetailPage'
import { EconsentPage } from '@/pages/econsent/EconsentPage'
import { EcoaPage } from '@/pages/ecoa/EcoaPage'
import { QuestionnairesPage } from '@/pages/questionnaires/QuestionnairesPage'
import { DocumentsPage } from '@/pages/documents/DocumentsPage'
import { MonitoringPage } from '@/pages/monitoring/MonitoringPage'
import { ReportsPage } from '@/pages/reports/ReportsPage'
import { AiCenterPage } from '@/pages/ai/AiCenterPage'
import { SecurityPage } from '@/pages/security/SecurityPage'
import { AuditPage } from '@/pages/audit/AuditPage'
import { SettingsPage } from '@/pages/settings/SettingsPage'
import { ProfilePage } from '@/pages/settings/ProfilePage'
import { NotificationsPage } from '@/pages/settings/NotificationsPage'

function App() {
  return (
    <Routes>
      {/* Public / marketing */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* Authenticated app shell — requires a logged-in session */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />

          <Route path="/admin/users" element={<UsersPage />} />
          <Route path="/admin/trials" element={<AdminTrialsPage />} />
          <Route path="/admin/sites" element={<SitesPage />} />

          <Route path="/trials" element={<TrialsPage />} />
          <Route path="/trials/:trialId" element={<TrialDetailPage />} />

          <Route path="/investigators" element={<InvestigatorsPage />} />
          <Route path="/patients" element={<PatientsPage />} />
          <Route path="/patients/:patientId" element={<PatientDetailPage />} />
          <Route path="/visits" element={<VisitsPage />} />

          <Route path="/ecrf" element={<EcrfListPage />} />
          <Route path="/ecrf/:ecrfId" element={<EcrfDetailPage />} />
          <Route path="/econsent" element={<EconsentPage />} />
          <Route path="/ecoa" element={<EcoaPage />} />
          <Route path="/questionnaires" element={<QuestionnairesPage />} />

          <Route path="/documents" element={<DocumentsPage />} />

          <Route path="/monitoring" element={<MonitoringPage />} />
          <Route path="/reports" element={<ReportsPage />} />

          <Route path="/ai" element={<AiCenterPage />} />
          <Route path="/ai/summarize" element={<AiCenterPage initialTab="summarize" />} />
          <Route path="/ai/missing-data" element={<AiCenterPage initialTab="missing-data" />} />
          <Route path="/ai/analytics" element={<AiCenterPage initialTab="analytics" />} />

          <Route path="/security" element={<SecurityPage />} />
          <Route path="/audit" element={<AuditPage />} />

          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default App
