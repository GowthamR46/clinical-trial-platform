export interface Investigator {
  id: string
  licenseNumber: string | null
  department: string | null
  user: { id: string; firstName: string; lastName: string; email: string; isActive: boolean }
  sites: Array<{
    id: string
    siteCode: string
    name: string
    status: string
    trial: { id: string; trialCode: string; name: string }
  }>
  _count: { trialPatients: number }
}
