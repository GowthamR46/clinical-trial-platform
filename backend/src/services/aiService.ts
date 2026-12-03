import { prisma } from '../lib/prisma'
import { AppError } from '../utils/AppError'
import { generateText, getLastUsedModel } from '../ai/aiClient'
import { readFile } from '../utils/documentStorage'
import { getReportsSummary } from './reportService'
import { getMonitoringSummary } from './monitoringService'

const TEXT_MIME_TYPES = new Set(['text/plain', 'text/markdown', 'text/csv', 'application/json'])

async function recordAiExchange(params: {
  userId: string
  type: 'DOCUMENT_SUMMARY' | 'MISSING_DATA' | 'ANALYTICS_QUERY'
  input: Record<string, unknown>
  output: unknown
  relatedEntityType?: string
  relatedEntityId?: string
}) {
  const request = await prisma.aIRequest.create({
    data: {
      userId: params.userId,
      type: params.type,
      input: params.input as never,
      relatedEntityType: params.relatedEntityType,
      relatedEntityId: params.relatedEntityId,
    },
  })
  await prisma.aIResponse.create({
    data: {
      requestId: request.id,
      output: params.output as never,
      model: getLastUsedModel(),
    },
  })
  return request.id
}

// ── Document summarization (spec section 20) ───────────────────────────

export async function summarizeDocument(documentId: string, userId: string) {
  const document = await prisma.document.findUnique({
    where: { id: documentId },
    include: { currentVersion: true },
  })
  if (!document || !document.currentVersion) {
    throw AppError.notFound('Document has no file to summarize')
  }

  if (!TEXT_MIME_TYPES.has(document.currentVersion.mimeType)) {
    throw AppError.badRequest(
      'AI summarization currently supports text-based files only (.txt, .md, .csv, .json). PDF/Word support can be added later.'
    )
  }

  const buffer = readFile(document.currentVersion.storageKey)
  const text = buffer.toString('utf-8').slice(0, 20000) // keep prompts bounded

  const prompt = `Summarize the following clinical trial document. Structure your answer with these exact headings: Study Objective, Study Duration, Participants, Key Procedures, Visit Schedule, Important Requirements. If a section isn't covered in the text, write "Not specified in this document." Keep each section to 1-3 sentences.\n\nDocument text:\n${text}`

  const summary = await generateText(
    prompt,
    'You are assisting with an educational clinical-trial prototype. Never present your output as an official clinical or regulatory decision — it requires human review.'
  )

  await recordAiExchange({
    userId,
    type: 'DOCUMENT_SUMMARY',
    input: { documentId },
    output: { summary },
    relatedEntityType: 'Document',
    relatedEntityId: documentId,
  })

  return { summary, requiresHumanReview: true }
}

// ── AI-assisted missing-data prioritization (spec section 21, Layer 2) ─

export async function summarizeMissingData(userId: string) {
  const monitoring = await getMonitoringSummary()

  if (monitoring.issues.length === 0) {
    const summary = 'No data-quality issues detected. All required fields, consents, and questionnaires are up to date.'
    await recordAiExchange({
      userId,
      type: 'MISSING_DATA',
      input: {},
      output: { summary },
    })
    return { summary, dataHealth: monitoring.dataHealth, issueCounts: monitoring.issueCounts }
  }

  const issuesText = monitoring.issues
    .slice(0, 50)
    .map((i) => `[${i.priority}] ${i.type}: ${i.description}`)
    .join('\n')

  const prompt = `You are reviewing rule-based data-quality findings from a clinical trial platform. Data health is ${monitoring.dataHealth.percentage}%. There are ${monitoring.issueCounts.high} high, ${monitoring.issueCounts.medium} medium, and ${monitoring.issueCounts.low} low priority issues.\n\nIssues:\n${issuesText}\n\nWrite a short (3-5 sentence) plain-English summary for a trial manager: what's most urgent, any patterns across sites or patients, and what to address first. Do not invent issues beyond what's listed.`

  const summary = await generateText(
    prompt,
    'You are assisting with an educational clinical-trial prototype. Be concise and factual; never invent data not provided.'
  )

  await recordAiExchange({
    userId,
    type: 'MISSING_DATA',
    input: { issueCount: monitoring.issues.length },
    output: { summary },
  })

  return { summary, dataHealth: monitoring.dataHealth, issueCounts: monitoring.issueCounts }
}

// ── Natural-language trial analytics assistant (spec section 22) ──────
//
// The AI never sees the database or writes SQL. It only ever sees the
// same pre-aggregated, already-authorized summary data these two
// controlled backend functions (reportService / monitoringService)
// return to the Reports and Monitoring pages themselves.

export async function answerAnalyticsQuestion(question: string, userId: string) {
  const [reports, monitoring] = await Promise.all([getReportsSummary(), getMonitoringSummary()])

  const contextJson = JSON.stringify(
    {
      trials: reports.trialEnrollment,
      visitStatusBreakdown: reports.visitStatusBreakdown,
      ecrfStatusBreakdown: reports.ecrfStatusBreakdown,
      documentStatusBreakdown: reports.documentStatusBreakdown,
      questionnaireStatusBreakdown: reports.questionnaireStatusBreakdown,
      consentStatusBreakdown: reports.consentStatusBreakdown,
      siteHealth: monitoring.siteHealth,
      dataHealthPercentage: monitoring.dataHealth.percentage,
      openIssueCounts: monitoring.issueCounts,
    },
    null,
    2
  )

  const prompt = `Here is the current trial data (JSON):\n${contextJson}\n\nQuestion: ${question}\n\nAnswer using only the data above. If the data doesn't contain the answer, say so plainly rather than guessing. Keep the answer to 2-4 sentences unless the question needs a list.`

  const answer = await generateText(
    prompt,
    'You are a clinical trial analytics assistant. You only ever answer from the JSON data you are given — you have no database access and must never claim to run a query.'
  )

  await recordAiExchange({
    userId,
    type: 'ANALYTICS_QUERY',
    input: { question },
    output: { answer },
  })

  return { answer }
}

export async function getAiHistory(userId: string) {
  return prisma.aIRequest.findMany({
    where: { userId },
    include: { response: true },
    orderBy: { createdAt: 'desc' },
    take: 20,
  })
}
