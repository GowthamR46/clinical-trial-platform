import { Response } from 'express'
import { sendSuccess } from '../utils/apiResponse'
import { asyncHandler } from '../utils/asyncHandler'
import { getReportsSummary } from '../services/reportService'
import type { AuthenticatedRequest } from '../middleware/auth'

export const getSummary = asyncHandler(async (_req: AuthenticatedRequest, res: Response) => {
  const summary = await getReportsSummary()
  return sendSuccess(res, summary)
})
