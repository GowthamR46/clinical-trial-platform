import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import compression from 'compression'
import cookieParser from 'cookie-parser'

import { env, isProduction } from './config/env'
import { apiRouter } from './routes'
import { apiLimiter } from './middleware/rateLimit'
import { notFoundHandler, errorHandler } from './middleware/errorHandler'

function isOriginAllowed(origin: string | undefined, configured: string): boolean {
  if (!origin) return true
  const normalizedOrigin = origin.replace(/\/+$/, '')
  const allowedList = configured
    .split(',')
    .map((item) => item.trim().replace(/\/+$/, ''))
    .filter(Boolean)

  for (const entry of allowedList) {
    const pattern = /^https?:\/\//i.test(entry) ? entry : `https://${entry}`
    if (pattern.includes('*')) {
      const escaped = pattern
        .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
        .replace(/\*/g, '.*')
      if (new RegExp(`^${escaped}$`, 'i').test(normalizedOrigin)) {
        return true
      }
    } else if (pattern.toLowerCase() === normalizedOrigin.toLowerCase()) {
      return true
    }
  }
  return false
}

export function createApp() {
  const app = express()

  // Trust the first reverse proxy (Render, Railway, Nginx, etc.) so rate limiting and req.ip work accurately.
  app.set('trust proxy', 1)
  app.disable('x-powered-by')
  app.use(helmet())
  app.use(
    cors({
      origin: (origin, callback) => {
        if (isOriginAllowed(origin, env.CORS_ORIGIN)) {
          callback(null, true)
        } else {
          callback(new Error(`Origin ${origin} not allowed by CORS`))
        }
      },
      credentials: true,
    })
  )
  app.use(compression())
  app.use(cookieParser())
  app.use(express.json({ limit: '5mb' }))
  app.use(express.urlencoded({ extended: true }))
  app.use(morgan(isProduction ? 'combined' : 'dev'))
  app.use('/api', apiLimiter)

  app.use('/api', apiRouter)

  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}
