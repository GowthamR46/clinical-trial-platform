import { prisma } from '../lib/prisma'
import { AppError } from '../utils/AppError'
import { saveFile, readFile, deleteFile } from '../utils/documentStorage'
import type { UploadDocumentInput } from '../validators/documentValidators'

const DOCUMENT_INCLUDE = {
  trial: { select: { id: true, trialCode: true, name: true } },
  site: { select: { id: true, siteCode: true, name: true } },
  uploadedBy: { select: { id: true, firstName: true, lastName: true } },
  currentVersion: true,
  _count: { select: { versions: true } },
} as const

export async function listDocuments(query: {
  category?: string
  trialId?: string
  page: number
  pageSize: number
}) {
  const { category, trialId, page, pageSize } = query

  const where = {
    ...(category ? { category: category as never } : {}),
    ...(trialId ? { trialId } : {}),
  }

  const [documents, total] = await Promise.all([
    prisma.document.findMany({
      where,
      include: DOCUMENT_INCLUDE,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.document.count({ where }),
  ])

  return { documents, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
}

export async function getDocumentById(id: string) {
  const document = await prisma.document.findUnique({ where: { id }, include: DOCUMENT_INCLUDE })
  if (!document) {
    throw AppError.notFound('Document not found')
  }
  return document
}

export async function uploadDocument(
  input: UploadDocumentInput,
  file: { buffer: Buffer; originalname: string; mimetype: string; size: number },
  uploadedById: string
) {
  if (input.trialId) {
    const trial = await prisma.trial.findUnique({ where: { id: input.trialId } })
    if (!trial) throw AppError.badRequest('The specified trial does not exist')
  }
  if (input.siteId) {
    const site = await prisma.site.findUnique({ where: { id: input.siteId } })
    if (!site) throw AppError.badRequest('The specified site does not exist')
  }

  const { storageKey } = saveFile(file.buffer, file.originalname)

  // Document and its first DocumentVersion reference each other
  // (Document.currentVersionId <-> DocumentVersion.documentId), so create
  // the document first, then the version, then link them.
  const document = await prisma.document.create({
    data: {
      title: input.title,
      category: input.category,
      trialId: input.trialId,
      siteId: input.siteId,
      status: 'DRAFT',
      uploadedById,
    },
  })

  const version = await prisma.documentVersion.create({
    data: {
      documentId: document.id,
      versionNumber: 1,
      storageKey,
      fileName: file.originalname,
      mimeType: file.mimetype,
      fileSizeBytes: file.size,
      uploadedById,
    },
  })

  return prisma.document.update({
    where: { id: document.id },
    data: { currentVersionId: version.id },
    include: DOCUMENT_INCLUDE,
  })
}

export async function addDocumentVersion(
  documentId: string,
  file: { buffer: Buffer; originalname: string; mimetype: string; size: number },
  uploadedById: string
) {
  const document = await prisma.document.findUnique({
    where: { id: documentId },
    include: { versions: true },
  })
  if (!document) {
    throw AppError.notFound('Document not found')
  }

  const { storageKey } = saveFile(file.buffer, file.originalname)
  const nextVersionNumber = document.versions.length + 1

  const version = await prisma.documentVersion.create({
    data: {
      documentId,
      versionNumber: nextVersionNumber,
      storageKey,
      fileName: file.originalname,
      mimeType: file.mimetype,
      fileSizeBytes: file.size,
      uploadedById,
    },
  })

  return prisma.document.update({
    where: { id: documentId },
    data: { currentVersionId: version.id },
    include: DOCUMENT_INCLUDE,
  })
}

export async function updateDocumentStatus(id: string, status: string) {
  const document = await prisma.document.findUnique({ where: { id } })
  if (!document) {
    throw AppError.notFound('Document not found')
  }

  return prisma.document.update({
    where: { id },
    data: { status: status as never },
    include: DOCUMENT_INCLUDE,
  })
}

export async function getDocumentFile(id: string) {
  const document = await prisma.document.findUnique({
    where: { id },
    include: { currentVersion: true },
  })
  if (!document || !document.currentVersion) {
    throw AppError.notFound('Document has no file to download')
  }

  const buffer = readFile(document.currentVersion.storageKey)
  return { buffer, version: document.currentVersion }
}

export async function deleteDocument(id: string) {
  const document = await prisma.document.findUnique({
    where: { id },
    include: { versions: true },
  })
  if (!document) {
    throw AppError.notFound('Document not found')
  }

  // Clear the currentVersionId FK first (it points into the versions
  // we're about to delete), then remove the version files from disk,
  // then delete the document (cascades to DocumentVersion rows).
  await prisma.document.update({ where: { id }, data: { currentVersionId: null } })
  for (const version of document.versions) {
    deleteFile(version.storageKey)
  }
  await prisma.document.delete({ where: { id } })
}
