import { prisma } from '../lib/prisma'
import type { AuditAction } from '@prisma/client'

interface AuditLogInput {
  userId?: string | null
  action: AuditAction
  entityType: string
  entityId?: string | null
  metadata?: Record<string, unknown>
  ipAddress?: string | null
}

export async function recordAuditLog(input: AuditLogInput) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: input.userId ?? null,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId ?? null,
        metadata: (input.metadata as never) ?? undefined,
        ipAddress: input.ipAddress ?? null,
      },
    })
  } catch (err) {
    // Audit logging must never break the primary request flow.
    console.error('Failed to write audit log:', err)
  }
}
