import { Router } from 'express'
import { healthRouter } from './health'
import { authRouter } from './auth'
import { usersRouter } from './users'
import { auditRouter } from './audit'
import { trialsRouter } from './trials'
import { sitesRouter } from './sites'
import { investigatorsRouter } from './investigators'
import { patientsRouter } from './patients'
import { visitsRouter } from './visits'
import { ecrfRouter } from './ecrf'
import { econsentRouter } from './econsent'
import { questionnairesRouter } from './questionnaires'
import { ecoaRouter } from './ecoa'
import { documentsRouter } from './documents'
import { reportsRouter } from './reports'
import { monitoringRouter } from './monitoring'
import { aiRouter } from './ai'
import { notImplementedRouter } from './notImplemented'

export const apiRouter = Router()

apiRouter.use('/health', healthRouter)
apiRouter.use('/auth', authRouter)
apiRouter.use('/users', usersRouter)
apiRouter.use('/audit', auditRouter)
apiRouter.use('/trials', trialsRouter)
apiRouter.use('/sites', sitesRouter)
apiRouter.use('/investigators', investigatorsRouter)
apiRouter.use('/patients', patientsRouter)
apiRouter.use('/visits', visitsRouter)
apiRouter.use('/ecrf', ecrfRouter)
apiRouter.use('/econsent', econsentRouter)
apiRouter.use('/questionnaires', questionnairesRouter)
apiRouter.use('/ecoa', ecoaRouter)
apiRouter.use('/documents', documentsRouter)
apiRouter.use('/reports', reportsRouter)
apiRouter.use('/monitoring', monitoringRouter)
apiRouter.use('/ai', aiRouter)

// Not yet built — reminders/notifications weren't part of this pass.
apiRouter.use('/reminders', notImplementedRouter('Reminders', 'a later phase'))
