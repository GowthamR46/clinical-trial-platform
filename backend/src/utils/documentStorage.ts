import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import { env } from '../config/env'

// Storage abstraction: today this writes to local disk. To swap in cloud
// object storage (S3, GCS, etc.) later, reimplement save/read/delete here
// with the same signatures — nothing above this module needs to change,
// since Document/DocumentVersion only ever store an opaque `storageKey`.

const STORAGE_ROOT = path.resolve(process.cwd(), env.DOCUMENT_STORAGE_PATH)

function ensureStorageRoot() {
  if (!fs.existsSync(STORAGE_ROOT)) {
    fs.mkdirSync(STORAGE_ROOT, { recursive: true })
  }
}

export function saveFile(buffer: Buffer, originalName: string): { storageKey: string } {
  ensureStorageRoot()
  const ext = path.extname(originalName)
  const storageKey = `${crypto.randomUUID()}${ext}`
  fs.writeFileSync(path.join(STORAGE_ROOT, storageKey), buffer)
  return { storageKey }
}

export function readFile(storageKey: string): Buffer {
  return fs.readFileSync(path.join(STORAGE_ROOT, storageKey))
}

export function deleteFile(storageKey: string): void {
  const filePath = path.join(STORAGE_ROOT, storageKey)
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath)
  }
}
