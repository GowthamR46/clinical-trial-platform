import { useEffect, useState, type FormEvent } from 'react'
import { Plus, Loader2, FolderKanban, Download, Trash2, Upload } from 'lucide-react'
import * as documentService from '@/services/documentService'
import { listTrials } from '@/services/trialService'
import { getApiErrorMessage } from '@/services/authService'
import { Modal } from '@/components/ui/Modal'
import { useAuthStore } from '@/store/authStore'
import type { TrialDocument, DocumentCategory, DocumentStatus } from '@/types/document'
import { DOCUMENT_CATEGORY_LABELS, DOCUMENT_STATUS_LABELS } from '@/types/document'
import type { Trial } from '@/types/trial'

const CATEGORIES: DocumentCategory[] = [
  'PROTOCOL',
  'CONSENT',
  'SITE_DOCUMENTS',
  'INVESTIGATOR_DOCUMENTS',
  'TRAINING',
  'REPORTS',
  'OTHER',
]

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function StatusBadge({ status }: { status: DocumentStatus }) {
  const colors: Record<DocumentStatus, string> = {
    DRAFT: 'bg-white/5 text-muted-2 border-white/10',
    PENDING_REVIEW: 'bg-warning/10 text-warning border-warning/30',
    APPROVED: 'bg-success/10 text-success border-success/30',
    ARCHIVED: 'bg-white/5 text-muted-2 border-white/10',
  }
  return (
    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${colors[status]}`}>
      {DOCUMENT_STATUS_LABELS[status]}
    </span>
  )
}

export function DocumentsPage() {
  const role = useAuthStore((s) => s.user?.role)
  const canManage = role === 'ADMIN' || role === 'TRIAL_MANAGER'

  const [documents, setDocuments] = useState<TrialDocument[] | null>(null)
  const [trials, setTrials] = useState<Trial[]>([])
  const [loadError, setLoadError] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const [showUpload, setShowUpload] = useState(false)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<DocumentCategory>('OTHER')
  const [trialId, setTrialId] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)

  async function loadAll() {
    try {
      const [docsResult, trialsResult] = await Promise.all([
        documentService.listDocuments(),
        listTrials(),
      ])
      setDocuments(docsResult.documents)
      setTrials(trialsResult.trials)
      setLoadError(null)
    } catch (err) {
      setLoadError(getApiErrorMessage(err, 'Could not load documents'))
    }
  }

  useEffect(() => {
    loadAll()
  }, [])

  async function handleUpload(e: FormEvent) {
    e.preventDefault()
    setUploadError(null)

    if (!title.trim() || !file) {
      setUploadError('Please give the document a title and choose a file.')
      return
    }

    setIsUploading(true)
    try {
      await documentService.uploadDocument({
        title: title.trim(),
        category,
        trialId: trialId || undefined,
        file,
      })
      setShowUpload(false)
      setTitle('')
      setCategory('OTHER')
      setTrialId('')
      setFile(null)
      await loadAll()
    } catch (err) {
      setUploadError(getApiErrorMessage(err, 'Could not upload document'))
    } finally {
      setIsUploading(false)
    }
  }

  async function handleDownload(doc: TrialDocument) {
    if (!doc.currentVersion) return
    setBusyId(doc.id)
    try {
      await documentService.downloadDocument(doc.id, doc.currentVersion.fileName)
    } catch (err) {
      setLoadError(getApiErrorMessage(err, 'Could not download document'))
    } finally {
      setBusyId(null)
    }
  }

  async function handleDelete(doc: TrialDocument) {
    setBusyId(doc.id)
    try {
      await documentService.deleteDocument(doc.id)
      await loadAll()
    } catch (err) {
      setLoadError(getApiErrorMessage(err, 'Could not delete document'))
    } finally {
      setBusyId(null)
    }
  }

  async function handleApprove(doc: TrialDocument) {
    setBusyId(doc.id)
    try {
      await documentService.updateDocumentStatus(doc.id, 'APPROVED')
      await loadAll()
    } catch (err) {
      setLoadError(getApiErrorMessage(err, 'Could not update document status'))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-text">Documents</h1>
          <p className="mt-1 text-sm text-muted">Upload, version, and manage trial documents.</p>
        </div>
        <button
          onClick={() => setShowUpload(true)}
          className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-background transition-transform hover:scale-[1.02]"
        >
          <Plus className="h-4 w-4" />
          Upload Document
        </button>
      </div>

      {loadError && (
        <div className="glass-card mb-4 border-error/30 p-4 text-sm text-error">{loadError}</div>
      )}

      {!documents && !loadError && (
        <div className="flex items-center gap-2 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading documents…
        </div>
      )}

      {documents && documents.length === 0 && (
        <div className="glass-card flex flex-col items-center gap-3 p-12 text-center">
          <FolderKanban className="h-8 w-8 text-muted-2" />
          <p className="text-sm text-muted">No documents uploaded yet.</p>
        </div>
      )}

      {documents && documents.length > 0 && (
        <div className="glass-card overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/5 text-xs uppercase tracking-wider text-muted-2">
                <th className="px-5 py-3 font-medium">Title</th>
                <th className="px-5 py-3 font-medium">Category</th>
                <th className="px-5 py-3 font-medium">Trial</th>
                <th className="px-5 py-3 font-medium">Size</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {documents.map((doc) => (
                <tr key={doc.id} className="border-b border-white/5 last:border-0 hover:bg-white/5">
                  <td className="px-5 py-3 text-text">{doc.title}</td>
                  <td className="px-5 py-3 text-muted">{DOCUMENT_CATEGORY_LABELS[doc.category]}</td>
                  <td className="px-5 py-3 text-muted">{doc.trial?.trialCode ?? '—'}</td>
                  <td className="px-5 py-3 text-muted-2">
                    {doc.currentVersion ? formatBytes(doc.currentVersion.fileSizeBytes) : '—'}
                  </td>
                  <td className="px-5 py-3">
                    <StatusBadge status={doc.status} />
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleDownload(doc)}
                        disabled={busyId === doc.id || !doc.currentVersion}
                        title="Download"
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-muted hover:bg-white/5 hover:text-text disabled:opacity-40"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>
                      {canManage && doc.status !== 'APPROVED' && (
                        <button
                          onClick={() => handleApprove(doc)}
                          disabled={busyId === doc.id}
                          className="rounded-lg border border-white/10 px-2.5 py-1 text-xs font-medium text-muted hover:bg-white/5 hover:text-text disabled:opacity-40"
                        >
                          Approve
                        </button>
                      )}
                      {canManage && (
                        <button
                          onClick={() => handleDelete(doc)}
                          disabled={busyId === doc.id}
                          title="Delete"
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-muted hover:bg-error/10 hover:text-error disabled:opacity-40"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showUpload && (
        <Modal title="Upload Document" onClose={() => setShowUpload(false)}>
          <form className="space-y-4" onSubmit={handleUpload}>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-surface/60 px-3.5 py-2.5 text-sm text-text placeholder:text-muted-2 focus:border-primary/40 focus:outline-none"
                placeholder="e.g. Trial Protocol v1.0"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as DocumentCategory)}
                className="w-full rounded-xl border border-white/10 bg-surface/60 px-3.5 py-2.5 text-sm text-text focus:border-primary/40 focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c} className="bg-surface">
                    {DOCUMENT_CATEGORY_LABELS[c]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">
                Trial <span className="text-muted-2">(optional)</span>
              </label>
              <select
                value={trialId}
                onChange={(e) => setTrialId(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-surface/60 px-3.5 py-2.5 text-sm text-text focus:border-primary/40 focus:outline-none"
              >
                <option value="" className="bg-surface">
                  Not tied to a trial
                </option>
                {trials.map((t) => (
                  <option key={t.id} value={t.id} className="bg-surface">
                    {t.trialCode} — {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">File</label>
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-white/15 bg-surface/40 px-3.5 py-4 text-sm text-muted hover:border-primary/40">
                <Upload className="h-4 w-4" />
                {file ? file.name : 'Choose a file — max 20MB'}
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                />
              </label>
            </div>

            {uploadError && (
              <p className="rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-xs text-error">
                {uploadError}
              </p>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowUpload(false)}
                className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-muted hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isUploading}
                className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-background disabled:opacity-60"
              >
                {isUploading && <Loader2 className="h-4 w-4 animate-spin" />}
                {isUploading ? 'Uploading…' : 'Upload'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
