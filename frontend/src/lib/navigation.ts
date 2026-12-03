import type { UserRole } from '@/types/auth'
import {
  LayoutDashboard,
  FlaskConical,
  Building2,
  Users,
  Stethoscope,
  CalendarClock,
  ClipboardList,
  FileSignature,
  ClipboardCheck,
  ListChecks,
  FolderKanban,
  Activity,
  BarChart3,
  Sparkles,
  ShieldCheck,
  History,
  Settings,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  label: string
  path: string
  icon: LucideIcon
  roles: UserRole[]
}

export interface NavSection {
  title?: string
  items: NavItem[]
}

const ALL_STAFF: UserRole[] = ['ADMIN', 'TRIAL_MANAGER', 'INVESTIGATOR']

export const navSections: NavSection[] = [
  {
    items: [
      { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['ADMIN', 'TRIAL_MANAGER', 'INVESTIGATOR', 'PATIENT'] },
    ],
  },
  {
    title: 'Trial Operations',
    items: [
      { label: 'Clinical Trials', path: '/trials', icon: FlaskConical, roles: ['ADMIN', 'TRIAL_MANAGER'] },
      { label: 'Sites', path: '/admin/sites', icon: Building2, roles: ['ADMIN', 'TRIAL_MANAGER'] },
      { label: 'Patients', path: '/patients', icon: Users, roles: ALL_STAFF },
      { label: 'Investigators', path: '/investigators', icon: Stethoscope, roles: ['ADMIN', 'TRIAL_MANAGER'] },
      { label: 'Visits', path: '/visits', icon: CalendarClock, roles: ALL_STAFF },
    ],
  },
  {
    title: 'Clinical Data',
    items: [
      { label: 'eCRF', path: '/ecrf', icon: ClipboardList, roles: ALL_STAFF },
      { label: 'eConsent', path: '/econsent', icon: FileSignature, roles: ALL_STAFF.concat('PATIENT') },
      { label: 'eCOA', path: '/ecoa', icon: ClipboardCheck, roles: ['PATIENT'] },
      { label: 'Questionnaires', path: '/questionnaires', icon: ListChecks, roles: ['INVESTIGATOR', 'TRIAL_MANAGER', 'ADMIN'] },
      { label: 'Documents', path: '/documents', icon: FolderKanban, roles: ALL_STAFF },
    ],
  },
  {
    title: 'Insights',
    items: [
      { label: 'Monitoring', path: '/monitoring', icon: Activity, roles: ['ADMIN', 'TRIAL_MANAGER'] },
      { label: 'Reports', path: '/reports', icon: BarChart3, roles: ['ADMIN', 'TRIAL_MANAGER'] },
      { label: 'AI Center', path: '/ai', icon: Sparkles, roles: ALL_STAFF },
    ],
  },
  {
    title: 'Governance',
    items: [
      { label: 'Security', path: '/security', icon: ShieldCheck, roles: ['ADMIN'] },
      { label: 'Audit Trail', path: '/audit', icon: History, roles: ['ADMIN', 'TRIAL_MANAGER'] },
      { label: 'Settings', path: '/settings', icon: Settings, roles: ['ADMIN', 'TRIAL_MANAGER', 'INVESTIGATOR', 'PATIENT'] },
    ],
  },
]
