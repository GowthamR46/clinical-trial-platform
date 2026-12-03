import { Response } from 'express'
import { sendSuccess } from '../utils/apiResponse'
import { asyncHandler } from '../utils/asyncHandler'
import { getMonitoringSummary } from '../services/monitoringService'
import type { AuthenticatedRequest } from '../middleware/auth'

export const getSummary = asyncHandler(async (_req: AuthenticatedRequest, res: Response) => {
  const summary = await getMonitoringSummary()
  return sendSuccess(res, summary)
})
