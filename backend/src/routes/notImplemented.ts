import { Router } from 'express'

/**
 * Returns a router that responds 501 Not Implemented for every method,
 * so the full /api surface from the spec is routable from Phase 1 even
 * before each feature module lands in its assigned phase.
 */
export function notImplementedRouter(featureName: string, phase: string): Router {
  const router = Router()
  router.all('/*splat', (_req, res) => {
    res.status(501).json({
      success: false,
      message: `${featureName} is not implemented yet (arriving in ${phase}).`,
    })
  })
  router.all('/', (_req, res) => {
    res.status(501).json({
      success: false,
      message: `${featureName} is not implemented yet (arriving in ${phase}).`,
    })
  })
  return router
}
