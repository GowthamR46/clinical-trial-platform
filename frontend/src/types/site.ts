export type SiteStatus = 'ACTIVE' | 'INACTIVE' | 'PENDING_ACTIVATION'

export interface Site {
  id: string
  siteCode: string
  name: string
  location: string
  status: SiteStatus
  trial: { id: string; trialCode: string; name: string }
  investigator: {
    id: string
    user: { firstName: string; lastName: string; email: string }
  } | null
  _count: { trialPatients: number }
}

export interface ListSitesResult {
  sites: Site[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface CreateSitePayload {
  trialId: string
  name: string
  location: string
  investigatorId?: string
}

export const SITE_STATUS_LABELS: Record<SiteStatus, string> = {
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
  PENDING_ACTIVATION: 'Pending activation',
}
