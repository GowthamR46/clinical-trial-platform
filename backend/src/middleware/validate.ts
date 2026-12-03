import { Request, Response, NextFunction } from 'express'
import { ZodType } from 'zod'
import { AppError } from '../utils/AppError'

type ValidationTarget = 'body' | 'query' | 'params'

export function validate(schema: ZodType, target: ValidationTarget = 'body') {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[target])

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }))
      return next(AppError.badRequest('Validation failed', errors))
    }

    if (target === 'body') {
      // req.body is a plain writable property in Express 5 — direct
      // assignment is fine and persists across later reads.
      req.body = result.data
      return next()
    }

    // Express 5 defines req.query and req.params as GETTERS that
    // re-parse the raw URL from scratch on every single access — there
    // is no cached object to mutate. Assigning to req.query / req.params
    // directly, or mutating whatever object a read of them returns, is
    // silently discarded: the next read re-triggers the getter and
    // returns a fresh, unvalidated object again. The only way to make
    // validated/coerced/defaulted data stick is to replace the getter
    // itself with a plain, static value.
    Object.defineProperty(req, target, {
      value: result.data,
      writable: true,
      configurable: true,
      enumerable: true,
    })

    return next()
  }
}
