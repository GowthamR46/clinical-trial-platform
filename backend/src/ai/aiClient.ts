import { env } from '../config/env'
import { AppError } from '../utils/AppError'

// In local development on Windows, prevent CA cert rejection issues
if (process.env.NODE_ENV !== 'production' && process.env.NODE_TLS_REJECT_UNAUTHORIZED === undefined) {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'
}

// @google/genai is an ESM-only package; this backend compiles to
// CommonJS, so it must be loaded via a dynamic import() rather than a
// static `import` (which would emit a `require()` call and fail at
// runtime). The import is cached after the first call.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let genAiModulePromise: Promise<any> | null = null

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function loadGenAi(): Promise<any> {
  if (!genAiModulePromise) {
    genAiModulePromise = import('@google/genai')
  }
  return genAiModulePromise
}

export function isAiConfigured(): boolean {
  return Boolean(env.GEMINI_API_KEY)
}

function getCandidateModels(): string[] {
  const primary = env.GEMINI_MODEL || 'gemini-3.5-flash-lite'
  const pool = [primary, 'gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-2.5-flash-lite']
  return Array.from(new Set(pool))
}

let activeModel = env.GEMINI_MODEL || 'gemini-3.5-flash-lite'

export function getLastUsedModel(): string {
  return activeModel
}

/**
 * Single entry point for every call to the LLM provider. Nothing outside
 * this file ever talks to Gemini directly — callers pass a prompt and get
 * plain text back. This keeps the "AI service layer" boundary from the
 * spec real: Frontend -> Node API -> AI Service -> LLM Provider.
 */
export async function generateText(prompt: string, systemInstruction?: string): Promise<string> {
  if (!env.GEMINI_API_KEY) {
    throw AppError.badRequest(
      'AI features are not configured. Set GEMINI_API_KEY in the backend .env to enable them.'
    )
  }

  const { GoogleGenAI } = await loadGenAi()
  const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY })

  const candidateModels = getCandidateModels()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let lastError: any = null

  const attemptCall = async (model: string) => {
    return await ai.models.generateContent({
      model,
      contents: prompt,
      ...(systemInstruction ? { config: { systemInstruction } } : {}),
    })
  }

  for (const model of candidateModels) {
    try {
      const response = await attemptCall(model)
      const text = response.text
      if (!text) {
        throw AppError.internal('AI provider returned an empty response')
      }
      activeModel = model
      return text
    } catch (err: any) {
      lastError = err

      // Check for Windows CA certificate issue
      const isCertError =
        err?.cause?.code === 'UNABLE_TO_VERIFY_LEAF_SIGNATURE' ||
        err?.code === 'UNABLE_TO_VERIFY_LEAF_SIGNATURE' ||
        (typeof err?.message === 'string' && err.message.includes('unable to verify the first certificate'))

      if (isCertError && process.env.NODE_TLS_REJECT_UNAUTHORIZED !== '0') {
        console.warn('⚠️ TLS certificate verification failed on Windows. Retrying with insecure TLS for dev...')
        process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'
        try {
          const response = await attemptCall(model)
          const text = response.text
          if (text) {
            activeModel = model
            return text
          }
        } catch (retryErr: any) {
          lastError = retryErr
        }
      }

      // If status is 503 (high demand) or 404 (model not found/deprecated), try next fallback
      const status = err?.status || err?.cause?.status
      if (status === 503 || status === 404) {
        console.warn(`[AI] Model ${model} returned ${status}. Trying fallback model...`)
        continue
      }

      // If 400/401/403, it's an invalid key or bad request, rethrow immediately
      if (status === 400 || status === 401 || status === 403) {
        throw AppError.badRequest(`Gemini API error: ${err.message || 'Invalid request'}`)
      }
    }
  }

  console.error('[AI] All Gemini candidate models failed:', lastError)
  const errorMessage = lastError?.message || 'AI service temporarily unavailable'
  throw AppError.internal(`AI provider error: ${errorMessage}`)
}

