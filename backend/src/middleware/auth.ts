import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { env } from '../config/env'
import { AppError } from '../utils/AppError'
import type { UserRole } from '../types/auth'

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string
    role: UserRole
  }
}

interface AccessTokenPayload {
  sub: string
  role: UserRole
}

/**
 * Verifies the Bearer JWT on the request and attaches the decoded user
 * to req.user. Full login/refresh token issuance is implemented in Phase 2;
 * this middleware establishes the contract every protected route relies on.
 */
export function requireAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  const header = req.headers.authorization
  const token = header?.startsWith('Bearer ') ? header.slice('Bearer '.length) : null

  if (!token) {
    return next(AppError.unauthorized('Authentication token missing'))
  }

  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as AccessTokenPayload
    req.user = { id: payload.sub, role: payload.role }
    return next()
  } catch {
    return next(AppError.unauthorized('Invalid or expired token'))
  }
}

/**
 * Restricts a route to one or more roles. Must run after requireAuth.
 */
export function requireRole(...roles: UserRole[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(AppError.unauthorized())
    }
    if (!roles.includes(req.user.role)) {
      return next(AppError.forbidden('You do not have permission to perform this action'))
    }
    return next()
  }
}
