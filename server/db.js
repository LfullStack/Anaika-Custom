import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = typeof globalThis.__filename === 'string'
  ? globalThis.__filename
  : (import.meta.url && import.meta.url.startsWith('file:') ? fileURLToPath(import.meta.url) : path.join(process.cwd(), 'server', 'index.js'))
const __dirname = typeof globalThis.__dirname === 'string'
  ? globalThis.__dirname
  : path.dirname(__filename)
const dataDir = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(__dirname, 'data')
const storePath = path.join(dataDir, 'store.json')
const STORE_KEY = 'store'
const UPLOADS_KEY_PREFIX = 'uploads/'
const IS_NETLIFY = Boolean(process.env.NETLIFY || process.env.NETLIFY_BLOBS_CONTEXT || process.env.AWS_LAMBDA_FUNCTION_NAME)

let blobStorePromise = null
let initPromise = null

async function getBlobStore() {
  if (!blobStorePromise) {
    blobStorePromise = import('@netlify/blobs').then(({ getStore }) =>
      getStore({ name: 'anaika-store', consistency: 'strong' }),
    )
  }
  return blobStorePromise
}

function ensureDir() {
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true })
}

async function readStoreLocal() {
  ensureDir()
  if (!fs.existsSync(storePath)) return null
  try {
    return JSON.parse(fs.readFileSync(storePath, 'utf8'))
  } catch (error) {
    console.error('[db] No fue posible leer store.json:', error.message)
    return null
  }
}

async function writeStoreLocal(data) {
  ensureDir()
  const tempPath = `${storePath}.tmp`
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf8')
  fs.renameSync(tempPath, storePath)
}

async function readStoreBlob() {
  const store = await getBlobStore()
  const value = await store.get(STORE_KEY, { type: 'json' })
  return value ?? null
}

async function writeStoreBlob(data) {
  const store = await getBlobStore()
  await store.setJSON(STORE_KEY, data)
}

export async function readStore() {
  return IS_NETLIFY ? readStoreBlob() : readStoreLocal()
}

export async function writeStore(data) {
  return IS_NETLIFY ? writeStoreBlob(data) : writeStoreLocal(data)
}

export async function initStore(createInitial) {
  if (!initPromise) {
    initPromise = (async () => {
      let store = await readStore()
      if (!store) {
        store = createInitial()
        await writeStore(store)
        console.log('[db] Base de datos inicial creada', IS_NETLIFY ? '(Netlify Blobs)' : `en ${storePath}`)
      }
      return store
    })()
  }
  return initPromise
}

export async function mutateStore(mutator) {
  const store = await readStore()
  if (!store) throw new Error('La base de datos no está inicializada')
  const result = await mutator(store)
  await writeStore(store)
  return result
}

export async function saveUpload(filename, buffer, contentType) {
  if (IS_NETLIFY) {
    const store = await getBlobStore()
    await store.set(`${UPLOADS_KEY_PREFIX}${filename}`, buffer, {
      metadata: { contentType },
    })
    return `/uploads/${filename}`
  }
  const uploadsDir = process.env.UPLOAD_DIR
    ? path.resolve(process.env.UPLOAD_DIR)
    : path.join(__dirname, 'uploads')
  if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true })
  fs.writeFileSync(path.join(uploadsDir, filename), buffer)
  return `/uploads/${filename}`
}

export async function readUpload(filename) {
  if (IS_NETLIFY) {
    const store = await getBlobStore()
    const result = await store.getWithMetadata(`${UPLOADS_KEY_PREFIX}${filename}`, { type: 'arrayBuffer' })
    if (!result || !result.data) return null
    return {
      buffer: Buffer.from(result.data),
      contentType: result.metadata?.contentType || 'application/octet-stream',
    }
  }
  const uploadsDir = process.env.UPLOAD_DIR
    ? path.resolve(process.env.UPLOAD_DIR)
    : path.join(__dirname, 'uploads')
  const filePath = path.join(uploadsDir, filename)
  if (!fs.existsSync(filePath)) return null
  const ext = path.extname(filename).toLowerCase()
  const contentType = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg'
  return { buffer: fs.readFileSync(filePath), contentType }
}

export const dbPath = storePath
export const isNetlify = IS_NETLIFY
