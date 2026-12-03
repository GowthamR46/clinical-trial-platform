// In local development on Windows, allow system/self-signed certs
if (process.env.NODE_ENV !== 'production' && process.env.NODE_TLS_REJECT_UNAUTHORIZED === undefined) {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'
}

import { createApp } from './app'
import { env } from './config/env'

const app = createApp()

const server = app.listen(env.PORT, () => {
  console.log(`🚀 API server listening on port ${env.PORT} [${env.NODE_ENV}]`)
})

function shutdown(signal: string) {
  console.log(`\n${signal} received. Shutting down gracefully...`)
  server.close(() => {
    console.log('Server closed.')
    process.exit(0)
  })
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))
