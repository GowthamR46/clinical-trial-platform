import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { env } from '../config/env'

declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined
}

// Prisma 7 removed the built-in query engine — PrismaClient now requires an
// explicit driver adapter. This is the Node.js `pg` driver.
const adapter = new PrismaPg({ connectionString: env.DATABASE_URL })

// Reuse the client across hot-reloads in dev to avoid exhausting DB connections.
export const prisma = global.__prisma ?? new PrismaClient({ adapter })

if (process.env.NODE_ENV !== 'production') {
  global.__prisma = prisma
}
