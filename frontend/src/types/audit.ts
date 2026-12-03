export interface AuditLog {
  id: string
  action: string
  entityType: string
  entityId: string | null
  metadata: Record<string, unknown> | null
  ipAddress: string | null
  createdAt: string
  user: { id: string; firstName: string; lastName: string; email: string; role: string } | null
}

export interface ListAuditLogsResult {
  logs: AuditLog[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}
