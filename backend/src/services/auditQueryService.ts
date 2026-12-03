import { prisma } from '../lib/prisma'

export interface ListAuditLogsQuery {
  entityType?: string
  action?: string
  page: number
  pageSize: number
}

export async function listAuditLogs(query: ListAuditLogsQuery) {
  const { entityType, action, page, pageSize } = query

  const where = {
    ...(entityType ? { entityType } : {}),
    ...(action ? { action: action as never } : {}),
  }

  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true, role: true } },
      },
    }),
    prisma.auditLog.count({ where }),
  ])

  return { logs, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
}
