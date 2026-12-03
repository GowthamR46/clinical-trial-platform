import { useEffect, useState, type FormEvent } from 'react'
import { Loader2, Sparkles, FileText, AlertTriangle, MessageSquare, AlertCircle } from 'lucide-react'
import * as aiService from '@/services/aiService'
import { listDocuments } from '@/services/documentService'
import { getApiErrorMessage } from '@/services/authService'
import type { AiStatus } from '@/types/ai'
import type { TrialDocument } from '@/types/document'

type Tab = 'summarize' | 'missing-data' | 'analytics'

function NotConfiguredNotice() {
  return (
    <div className="glass-card flex flex-col items-center gap-3 p-10 text-center">
      <AlertCircle className="h-8 w-8 text-warning" />
      <p className="text-sm font-medium text-text">AI features aren't configured yet</p>
      <p className="max-w-md text-xs text-muted">
        An administrator needs to set <code className="text-primary">GEMINI_API_KEY</code> in the
        backend environment to enable document summarization, missing-data narratives, and the
        analytics assistant.
      </p>
    </div>
  )
}

function SummarizeTab() {
  const [documents, setDocuments] = useState<TrialDocument[]>([])
  const [documentId, setDocumentId] = useState('')
  const [summary, setSummary] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    listDocuments()
      .then((result) => {
        setDocuments(result.documents)
        if (result.documents.length > 0) setDocumentId(result.documents[0].id)
      })
      .catch(() => setDocuments([]))
  }, [])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSummary(null)
    if (!documentId) {
      setError('Please choose a document first.')
      return
    }
    setIsLoading(true)
    try {
      const result = await aiService.summarizeDocument(documentId)
      setSummary(result.summary)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not summarize document'))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="glass-card p-6">
      <p className="mb-4 text-sm text-muted">
        Select an uploaded document and get a structured AI summary. Currently supports
        text-based files (.txt, .md, .csv, .json).
      </p>
      <form onSubmit={handleSubmit} className="flex flex-wrap gap-3">
        <select
          value={documentId}
          onChange={(e) => setDocumentId(e.target.value)}
          className="flex-1 rounded-xl border border-white/10 bg-surface/60 px-3.5 py-2.5 text-sm text-text focus:border-primary/40 focus:outline-none"
        >
          {documents.length === 0 && (
            <option value="" className="bg-surface">
              No documents uploaded yet
            </option>
          )}
          {documents.map((d) => (
            <option key={d.id} value={d.id} className="bg-surface">
              {d.title}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={isLoading || documents.length === 0}
          className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-background disabled:opacity-60"
        >
          {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
          Summarize
        </button>
      </form>

      {error && (
        <p className="mt-4 rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-xs text-error">
          {error}
        </p>
      )}

      {summary && (
        <div className="mt-5 rounded-xl border border-white/10 bg-surface/40 p-4">
          <p className="whitespace-pre-line text-sm leading-relaxed text-text">{summary}</p>
          <p className="mt-3 text-[11px] italic text-muted-2">
            AI-generated — requires human review before use in any clinical or regulatory
            decision.
          </p>
        </div>
      )}
    </div>
  )
}

function MissingDataTab() {
  const [result, setResult] = useState<Awaited<ReturnType<typeof aiService.summarizeMissingData>> | null>(
    null
  )
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  async function handleGenerate() {
    setError(null)
    setIsLoading(true)
    try {
      const r = await aiService.summarizeMissingData()
      setResult(r)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not generate summary'))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="glass-card p-6">
      <p className="mb-4 text-sm text-muted">
        Runs the rule-based missing-data checks (required eCRF fields, overdue questionnaires,
        pending consents, missed visits) and asks AI to prioritize and explain the findings in
        plain language.
      </p>
      <button
        onClick={handleGenerate}
        disabled={isLoading}
        className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-background disabled:opacity-60"
      >
        {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
        Generate Summary
      </button>

      {error && (
        <p className="mt-4 rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-xs text-error">
          {error}
        </p>
      )}

      {result && (
        <div className="mt-5 space-y-4">
          <div className="grid grid-cols-4 gap-3 text-center">
            <div className="rounded-lg bg-white/5 py-2">
              <p className="text-lg font-semibold text-text">{result.dataHealth.percentage}%</p>
              <p className="text-[10px] text-muted-2">Data Health</p>
            </div>
            <div className="rounded-lg bg-white/5 py-2">
              <p className="text-lg font-semibold text-error">{result.issueCounts.high}</p>
              <p className="text-[10px] text-muted-2">High</p>
            </div>
            <div className="rounded-lg bg-white/5 py-2">
              <p className="text-lg font-semibold text-warning">{result.issueCounts.medium}</p>
              <p className="text-[10px] text-muted-2">Medium</p>
            </div>
            <div className="rounded-lg bg-white/5 py-2">
              <p className="text-lg font-semibold text-muted-2">{result.issueCounts.low}</p>
              <p className="text-[10px] text-muted-2">Low</p>
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-surface/40 p-4">
            <p className="whitespace-pre-line text-sm leading-relaxed text-text">{result.summary}</p>
          </div>
        </div>
      )}
    </div>
  )
}

function AnalyticsTab() {
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const suggestions = [
    'Which trial has the most enrolled patients?',
    'How many visits are completed vs missed?',
    'What is the overall data health percentage?',
  ]

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setAnswer(null)
    if (!question.trim()) {
      setError('Please type a question.')
      return
    }
    setIsLoading(true)
    try {
      const result = await aiService.askAnalytics(question.trim())
      setAnswer(result.answer)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not answer that question'))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="glass-card p-6">
      <p className="mb-4 text-sm text-muted">
        Ask a question in plain English. The AI answers only from your trials, sites, visits,
        eCRF, document, and consent data — it never queries the database directly.
      </p>

      <div className="mb-4 flex flex-wrap gap-2">
        {suggestions.map((s) => (
          <button
            key={s}
            onClick={() => setQuestion(s)}
            className="rounded-full border border-white/10 px-3 py-1 text-xs text-muted hover:bg-white/5 hover:text-text"
          >
            {s}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-3">
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask about trials, sites, visits, or data health…"
          className="flex-1 rounded-xl border border-white/10 bg-surface/60 px-3.5 py-2.5 text-sm text-text placeholder:text-muted-2 focus:border-primary/40 focus:outline-none"
        />
        <button
          type="submit"
          disabled={isLoading}
          className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-background disabled:opacity-60"
        >
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageSquare className="h-4 w-4" />}
          Ask
        </button>
      </form>

      {error && (
        <p className="mt-4 rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-xs text-error">
          {error}
        </p>
      )}

      {answer && (
        <div className="mt-5 rounded-xl border border-white/10 bg-surface/40 p-4">
          <p className="whitespace-pre-line text-sm leading-relaxed text-text">{answer}</p>
        </div>
      )}
    </div>
  )
}

export function AiCenterPage({ initialTab = 'summarize' }: { initialTab?: Tab }) {
  const [status, setStatus] = useState<AiStatus | null>(null)
  const [tab, setTab] = useState<Tab>(initialTab)

  useEffect(() => {
    aiService
      .getAiStatus()
      .then(setStatus)
      .catch(() => setStatus({ configured: false }))
  }, [])

  const tabs: Array<{ id: Tab; label: string; icon: typeof FileText }> = [
    { id: 'summarize', label: 'Document Summary', icon: FileText },
    { id: 'missing-data', label: 'Missing Data', icon: AlertTriangle },
    { id: 'analytics', label: 'Analytics Assistant', icon: MessageSquare },
  ]

  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-semibold text-text">AI Center</h1>
          <p className="mt-1 text-sm text-muted">
            AI summarization, missing-data detection, and analytics assistant.
          </p>
        </div>
      </div>

      {status === null ? (
        <div className="flex items-center gap-2 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin" />
          Checking AI configuration…
        </div>
      ) : !status.configured ? (
        <NotConfiguredNotice />
      ) : (
        <>
          <div className="mb-5 flex gap-2 border-b border-white/5">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
                  tab === t.id
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted hover:text-text'
                }`}
              >
                <t.icon className="h-4 w-4" />
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'summarize' && <SummarizeTab />}
          {tab === 'missing-data' && <MissingDataTab />}
          {tab === 'analytics' && <AnalyticsTab />}
        </>
      )}
    </div>
  )
}
