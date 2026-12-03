export class AppError extends Error {
  public readonly status: number
  public readonly isOperational: boolean
  public readonly errors?: Array<{ field?: string; message: string }>

  constructor(
    message: string,
    status = 400,
    errors?: Array<{ field?: string; message: string }>
  ) {
    super(message)
    this.status = status
    this.isOperational = true
    this.errors = errors
    Object.setPrototypeOf(this, AppError.prototype)
  }

  static badRequest(message: string, errors?: Array<{ field?: string; message: string }>) {
    return new AppError(message, 400, errors)
  }

  static unauthorized(message = 'Unauthorized') {
    return new AppError(message, 401)
  }

  static forbidden(message = 'Forbidden') {
    return new AppError(message, 403)
  }

  static notFound(message = 'Resource not found') {
    return new AppError(message, 404)
  }

  static conflict(message: string) {
    return new AppError(message, 409)
  }

  static internal(message = 'Internal server error') {
    return new AppError(message, 500)
  }
}
