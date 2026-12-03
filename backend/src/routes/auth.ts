import { Router } from 'express'
import { validate } from '../middleware/validate'
import { requireAuth } from '../middleware/auth'
import { authLimiter } from '../middleware/rateLimit'
import { registerSchema, loginSchema, updateProfileSchema, changePasswordSchema } from '../validators/authValidators'
import * as authController from '../controllers/authController'

export const authRouter = Router()

authRouter.post('/register', authLimiter, validate(registerSchema), authController.register)
authRouter.post('/login', authLimiter, validate(loginSchema), authController.login)
authRouter.post('/refresh', authLimiter, authController.refresh)
authRouter.post('/logout', requireAuth, authController.logout)
authRouter.get('/me', requireAuth, authController.me)
authRouter.patch('/me', requireAuth, validate(updateProfileSchema), authController.updateProfile)
authRouter.post(
  '/change-password',
  requireAuth,
  validate(changePasswordSchema),
  authController.changePassword
)
