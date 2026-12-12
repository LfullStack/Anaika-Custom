import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dataDir = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(__dirname, 'data')
const storePath = path.join(dataDir, 'store.json')

function ensureDir() {
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true })
}

export function readStore() {
  ensureDir()
  if (!fs.existsSync(storePath)) return null
  try {
    return JSON.parse(fs.readFileSync(storePath, 'utf8'))
  } catch (error) {
    console.error('[db] No fue posible leer store.json:', error.message)
    return null
  }
}

export function writeStore(store) {
  ensureDir()
  const tempPath = `${storePath}.tmp`
  fs.writeFileSync(tempPath, JSON.stringify(store, null, 2), 'utf8')
  fs.renameSync(tempPath, storePath)
}

export function initStore(createInitial) {
  let store = readStore()
  if (!store) {
    store = createInitial()
    writeStore(store)
    console.log('[db] Base de datos inicial creada en', storePath)
  }
  return store
}

export function mutateStore(mutator) {
  const store = readStore()
  if (!store) throw new Error('La base de datos no está inicializada')
  const result = mutator(store)
  writeStore(store)
  return result
}

export const dbPath = storePath
