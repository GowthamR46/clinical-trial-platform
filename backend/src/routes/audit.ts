import { Router } from 'express'
import { z } from 'zod'
import { requireAuth, requireRole } from '../middleware/auth'
import { validate } from '../middleware/validate'
import { sendSuccess } from '../utils/apiResponse'
import { asyncHandler } from '../utils/asyncHandler'
import { listAuditLogs } from '../services/auditQueryService'

const listAuditLogsQuerySchema = z.object({
  entityType: z.string().trim().optional(),
  action: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
})

export const auditRouter = Router()

auditRouter.use(requireAuth, requireRole('ADMIN', 'TRIAL_MANAGER'))

auditRouter.get(
  '/',
  validate(listAuditLogsQuerySchema, 'query'),
  asyncHandler(async (req, res) => {
    const result = await listAuditLogs(req.query as never)
    return sendSuccess(res, result)
  })
)
