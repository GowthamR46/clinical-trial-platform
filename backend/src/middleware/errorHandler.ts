import { Request, Response, NextFunction } from 'express'
import { AppError } from '../utils/AppError'
import { isProduction } from '../config/env'

export function notFoundHandler(req: Request, res: Response) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  })
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    return res.status(err.status).json({
      success: false,
      message: err.message,
      ...(err.errors ? { errors: err.errors } : {}),
    })
  }

  // Unexpected/programmer error — log full detail server-side, hide it from the client
  console.error('Unhandled error:', err)

  return res.status(500).json({
    success: false,
    message: 'Something went wrong. Please try again later.',
    ...(isProduction ? {} : { detail: err instanceof Error ? err.message : String(err) }),
  })
}
