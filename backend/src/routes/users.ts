import { Router } from 'express'
import { requireAuth, requireRole } from '../middleware/auth'
import { validate } from '../middleware/validate'
import {
  createUserSchema,
  updateUserSchema,
  listUsersQuerySchema,
  userIdParamSchema,
} from '../validators/userValidators'
import * as userController from '../controllers/userController'

export const usersRouter = Router()

usersRouter.use(requireAuth, requireRole('ADMIN'))

usersRouter.get('/', validate(listUsersQuerySchema, 'query'), userController.listUsers)
usersRouter.get('/:id', validate(userIdParamSchema, 'params'), userController.getUser)
usersRouter.post('/', validate(createUserSchema), userController.createUser)
usersRouter.patch(
  '/:id',
  validate(userIdParamSchema, 'params'),
  validate(updateUserSchema),
  userController.updateUser
)
usersRouter.post('/:id/activate', validate(userIdParamSchema, 'params'), userController.activateUser)
usersRouter.post('/:id/deactivate', validate(userIdParamSchema, 'params'), userController.deactivateUser)
