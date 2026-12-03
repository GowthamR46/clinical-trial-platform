import { Response } from 'express'
import { env, isProduction } from '../config/env'
import { sendSuccess } from '../utils/apiResponse'
import { asyncHandler } from '../utils/asyncHandler'
import { AppError } from '../utils/AppError'
import { recordAuditLog } from '../services/auditService'
import * as authService from '../services/authService'
import type { AuthenticatedRequest } from '../middleware/auth'
import type { Request } from 'express'

const REFRESH_COOKIE = 'ctms_refresh_token'

const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? ('none' as const) : ('lax' as const),
  path: '/api/auth',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
}

function setRefreshCookie(res: Response, token: string) {
  res.cookie(REFRESH_COOKIE, token, REFRESH_COOKIE_OPTIONS)
}

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { user, accessToken, refreshToken } = await authService.registerPatient(req.body)
  setRefreshCookie(res, refreshToken)
  await recordAuditLog({
    userId: user.id,
    action: 'CREATE',
    entityType: 'User',
    entityId: user.id,
    ipAddress: req.ip,
  })
  return sendSuccess(res, { user, accessToken }, 'Account created', 201)
})

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { user, accessToken, refreshToken } = await authService.login(req.body)
  setRefreshCookie(res, refreshToken)
  await recordAuditLog({
    userId: user.id,
    action: 'LOGIN',
    entityType: 'User',
    entityId: user.id,
    ipAddress: req.ip,
  })
  return sendSuccess(res, { user, accessToken }, 'Logged in successfully')
})

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const token = req.cookies?.[REFRESH_COOKIE]
  if (!token) {
    throw AppError.unauthorized('No refresh token provided')
  }
  const { user, accessToken, refreshToken } = await authService.refreshSession(token)
  setRefreshCookie(res, refreshToken)
  return sendSuccess(res, { user, accessToken }, 'Session refreshed')
})

export const logout = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  res.clearCookie(REFRESH_COOKIE, {
    path: '/api/auth',
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
  })
  if (req.user) {
    await recordAuditLog({
      userId: req.user.id,
      action: 'LOGOUT',
      entityType: 'User',
      entityId: req.user.id,
      ipAddress: req.ip,
    })
  }
  return sendSuccess(res, null, 'Logged out successfully')
})

export const me = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw AppError.unauthorized()
  }
  const user = await authService.getCurrentUser(req.user.id)
  return sendSuccess(res, { user })
})

export const updateProfile = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) throw AppError.unauthorized()
  const user = await authService.updateOwnProfile(req.user.id, req.body)
  await recordAuditLog({
    userId: req.user.id,
    action: 'UPDATE',
    entityType: 'User',
    entityId: req.user.id,
    metadata: { change: 'profile updated' },
    ipAddress: req.ip,
  })
  return sendSuccess(res, { user }, 'Profile updated')
})

export const changePassword = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) throw AppError.unauthorized()
  await authService.changeOwnPassword(req.user.id, req.body)
  await recordAuditLog({
    userId: req.user.id,
    action: 'UPDATE',
    entityType: 'User',
    entityId: req.user.id,
    metadata: { change: 'password changed' },
    ipAddress: req.ip,
  })
  return sendSuccess(res, null, 'Password changed successfully')
})

export const _env = env // referenced to avoid unused-import lint noise if env is only used for options above
