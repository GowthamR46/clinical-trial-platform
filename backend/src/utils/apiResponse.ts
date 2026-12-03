import { Response } from 'express'

export function sendSuccess<T>(res: Response, data: T, message = 'Operation successful', status = 200) {
  return res.status(status).json({
    success: true,
    data,
    message,
  })
}

export function sendError(
  res: Response,
  message: string,
  status = 400,
  errors?: Array<{ field?: string; message: string }>
) {
  return res.status(status).json({
    success: false,
    message,
    ...(errors ? { errors } : {}),
  })
}
