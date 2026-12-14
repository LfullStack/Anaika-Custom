import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getStore as getNetlifyStore } from '@netlify/blobs'

const __filename = typeof globalThis.__filename === 'string'
  ? globalThis.__filename
  : (import.meta.url && import.meta.url.startsWith('file:') ? fileURLToPath(import.meta.url) : path.join(process.cwd(), 'server', 'db.js'))
const __dirname = typeof globalThis.__dirname === 'string'
  ? globalThis.__dirname
  : path.dirname(__filename)

const dataDir = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(__dirname, 'data')
const storePath = path.join(dataDir, 'store.json')
const STORE_KEY = 'store'
const UPLOADS_KEY_PREFIX = 'uploads/'
const IS_NETLIFY = Boolean(process.env.NETLIFY || process.env.NETLIFY_BLOBS_CONTEXT || process.env.AWS_LAMBDA_FUNCTION_NAME)

let blobStore = null
let blobStoreResolved = false
let initPromise = null
let memoryStore = globalThis.__anaikaMemoryStore || null

function getBlobStore() {
  if (blobStoreResolved) return blobStore
  blobStoreResolved = true
  try {
    const options = { name: 'anaika-store', consistency: 'strong' }
    // Permite configuración manual si el entorno automático de Netlify no está disponible.
    const siteID = process.env.NETLIFY_SITE_ID || process.env.SITE_ID
    const token = process.env.NETLIFY_BLOBS_TOKEN || process.env.NETLIFY_API_TOKEN
    if (siteID && token) {
      options.siteID = siteID
      options.token = token
    }
    blobStore = getNetlifyStore(options)
  } catch (error) {
    console.warn('[db] Netlify Blobs no disponible, usando memoria temporal:', error.message)
    blobStore = null
  }
  return blobStore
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
  const store = getBlobStore()
  if (!store) return memoryStore
  try {
    const value = await store.get(STORE_KEY, { type: 'json' })
    return value ?? memoryStore
  } catch (error) {
    console.warn('[db] No se pudo leer Blobs, usando memoria temporal:', error.message)
    return memoryStore
  }
}

async function writeStoreBlob(data) {
  memoryStore = data
  globalThis.__anaikaMemoryStore = data
  const store = getBlobStore()
  if (!store) return
  try {
    await store.setJSON(STORE_KEY, data)
  } catch (error) {
    console.warn('[db] No se pudo guardar en Blobs, queda en memoria temporal:', error.message)
  }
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
        console.log('[db] Base de datos inicial creada', IS_NETLIFY ? '(Netlify)' : `en ${storePath}`)
      }
      memoryStore = store
      globalThis.__anaikaMemoryStore = store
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
    const store = getBlobStore()
    if (store) {
      try {
        await store.set(`${UPLOADS_KEY_PREFIX}${filename}`, buffer, {
          metadata: { contentType },
        })
        return `/uploads/${filename}`
      } catch (error) {
        console.warn('[db] No se pudo guardar upload en Blobs:', error.message)
      }
    }
    // Fallback memoria (no persistente)
    const mem = (globalThis.__anaikaUploads = globalThis.__anaikaUploads || new Map())
    mem.set(filename, { buffer: Buffer.from(buffer), contentType })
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
    const store = getBlobStore()
    if (store) {
      try {
        const result = await store.getWithMetadata(`${UPLOADS_KEY_PREFIX}${filename}`, { type: 'arrayBuffer' })
        if (result && result.data) {
          return {
            buffer: Buffer.from(result.data),
            contentType: result.metadata?.contentType || 'application/octet-stream',
          }
        }
      } catch (error) {
        console.warn('[db] No se pudo leer upload de Blobs:', error.message)
      }
    }
    const mem = globalThis.__anaikaUploads
    const hit = mem && mem.get(filename)
    return hit || null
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
