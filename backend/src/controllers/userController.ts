import { Response } from 'express'
import { sendSuccess } from '../utils/apiResponse'
import { asyncHandler } from '../utils/asyncHandler'
import { recordAuditLog } from '../services/auditService'
import * as userService from '../services/userService'
import type { AuthenticatedRequest } from '../middleware/auth'

export const listUsers = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const result = await userService.listUsers(req.query as never)
  return sendSuccess(res, result)
})

export const getUser = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const user = await userService.getUserById(req.params.id as string)
  return sendSuccess(res, { user })
})

export const createUser = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const user = await userService.createStaffUser(req.body)
  await recordAuditLog({
    userId: req.user?.id,
    action: 'CREATE',
    entityType: 'User',
    entityId: user.id,
    ipAddress: req.ip,
  })
  return sendSuccess(res, { user }, 'User created', 201)
})

export const updateUser = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const user = await userService.updateUser(req.params.id as string, req.body)
  await recordAuditLog({
    userId: req.user?.id,
    action: 'UPDATE',
    entityType: 'User',
    entityId: user.id,
    ipAddress: req.ip,
  })
  return sendSuccess(res, { user }, 'User updated')
})

export const activateUser = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const user = await userService.setUserActive(req.params.id as string, true)
  await recordAuditLog({
    userId: req.user?.id,
    action: 'UPDATE',
    entityType: 'User',
    entityId: user.id,
    metadata: { change: 'activated' },
    ipAddress: req.ip,
  })
  return sendSuccess(res, { user }, 'User activated')
})

export const deactivateUser = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const user = await userService.setUserActive(req.params.id as string, false)
  await recordAuditLog({
    userId: req.user?.id,
    action: 'UPDATE',
    entityType: 'User',
    entityId: user.id,
    metadata: { change: 'deactivated' },
    ipAddress: req.ip,
  })
  return sendSuccess(res, { user }, 'User deactivated')
})
