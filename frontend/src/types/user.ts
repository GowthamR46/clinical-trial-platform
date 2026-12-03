export type StaffRole = 'ADMIN' | 'TRIAL_MANAGER' | 'INVESTIGATOR'

export interface ManagedUser {
  id: string
  email: string
  firstName: string
  lastName: string
  role: 'ADMIN' | 'TRIAL_MANAGER' | 'INVESTIGATOR' | 'PATIENT'
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface ListUsersResult {
  users: ManagedUser[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface CreateStaffUserPayload {
  firstName: string
  lastName: string
  email: string
  password: string
  role: StaffRole
}

export const STAFF_ROLE_LABELS: Record<StaffRole, string> = {
  ADMIN: 'Admin',
  TRIAL_MANAGER: 'Trial Manager',
  INVESTIGATOR: 'Investigator',
}
