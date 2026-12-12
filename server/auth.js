import crypto from 'node:crypto'

const SECRET = process.env.AUTH_SECRET || 'anaika-dev-secret-change-me'
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@anaika.co'
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'anaika2026'
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000

function base64url(value) {
  return Buffer.from(value).toString('base64url')
}

function sign(body) {
  return crypto.createHmac('sha256', SECRET).update(body).digest('base64url')
}

function safeEqual(a, b) {
  const left = Buffer.from(String(a))
  const right = Buffer.from(String(b))
  if (left.length !== right.length) return false
  return crypto.timingSafeEqual(left, right)
}

export function adminEmail() {
  return ADMIN_EMAIL
}

export function verifyCredentials(email, password) {
  return safeEqual(email.trim().toLowerCase(), ADMIN_EMAIL.toLowerCase()) && safeEqual(password, ADMIN_PASSWORD)
}

export function createToken(email) {
  const payload = base64url(JSON.stringify({ sub: email, exp: Date.now() + TOKEN_TTL_MS }))
  return `${payload}.${sign(payload)}`
}

export function verifyToken(token) {
  if (!token || !token.includes('.')) return null
  const [payload, signature] = token.split('.')
  if (!safeEqual(signature, sign(payload))) return null
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
    if (!parsed.exp || parsed.exp < Date.now()) return null
    return parsed
  } catch {
    return null
  }
}

export function requireAdmin(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''
  const payload = verifyToken(token)
  if (!payload) {
    return res.status(401).json({ error: 'Sesión vencida o no autorizada.' })
  }
  req.admin = payload
  next()
}
