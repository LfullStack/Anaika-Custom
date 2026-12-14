import 'dotenv/config'
import express from 'express'
import compression from 'compression'
import multer from 'multer'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { z } from 'zod'
import { initStore, readStore, writeStore, mutateStore, saveUpload, readUpload, isNetlify } from './db.js'
import { seedProducts, seedSettings } from './seed-data.js'
import { createToken, adminEmail, requireAdmin, verifyCredentials, verifyToken } from './auth.js'
import { createPaymentIntent, provider as paymentProvider } from './payments.js'

const __filename = typeof globalThis.__filename === 'string'
  ? globalThis.__filename
  : (import.meta.url && import.meta.url.startsWith('file:') ? fileURLToPath(import.meta.url) : path.join(process.cwd(), 'server', 'index.js'))
const __dirname = typeof globalThis.__dirname === 'string'
  ? globalThis.__dirname
  : path.dirname(__filename)
const rootDir = path.resolve(__dirname, '..')
const distDir = path.join(rootDir, 'dist')
const uploadsDir = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : path.join(__dirname, 'uploads')
const PORT = Number(process.env.PORT || 5174)
const isProduction = process.env.NODE_ENV === 'production'
const MAX_UPLOAD_BYTES = (process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME) ? 4 * 1024 * 1024 : 8 * 1024 * 1024
const IS_SERVERLESS = Boolean(process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME)

if (!IS_SERVERLESS && !fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true })

function settingsFromEnv() {
  return {
    ...seedSettings,
    whatsapp: process.env.STORE_WHATSAPP || seedSettings.whatsapp,
    email: process.env.STORE_EMAIL || seedSettings.email,
    instagram: process.env.STORE_INSTAGRAM || seedSettings.instagram,
    tiktok: process.env.STORE_TIKTOK || seedSettings.tiktok,
    city: process.env.STORE_CITY || seedSettings.city,
    address: process.env.STORE_ADDRESS || seedSettings.address,
    shippingCost: Number(process.env.SHIPPING_COST || seedSettings.shippingCost),
    freeShippingThreshold: Number(
      process.env.FREE_SHIPPING_THRESHOLD || seedSettings.freeShippingThreshold,
    ),
  }
}

let storeReady = null

export async function ensureStore() {
  if (!storeReady) {
    storeReady = initStore(() => ({
      products: seedProducts,
      orders: [],
      subscribers: [],
      messages: [],
      settings: settingsFromEnv(),
      createdAt: new Date().toISOString(),
    })).then(async (store) => {
      // Completa claves nuevas sin borrar datos existentes.
      if (!store.settings) {
        store.settings = settingsFromEnv()
        await writeStore(store)
      }
      return store
    })
  }
  return storeReady
}

const app = express()
app.disable('x-powered-by')
app.use(compression())
app.use(express.json({ limit: '1mb' }))
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  res.setHeader('X-Frame-Options', 'SAMEORIGIN')
  next()
})

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowed.includes(file.mimetype)) {
      return cb(new Error('Formato no permitido. Usa JPG, PNG o WEBP.'))
    }
    cb(null, true)
  },
})

function hasValidSignature(buffer, mimetype) {
  if (!buffer || buffer.length < 12) return false
  if (mimetype === 'image/jpeg') return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff
  if (mimetype === 'image/png') return buffer.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))
  if (mimetype === 'image/webp') {
    return buffer.subarray(0, 4).toString('ascii') === 'RIFF' && buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  }
  return false
}

function normalizeProductInput(input) {
  return {
    name: String(input.name || '').trim(),
    slug: String(input.slug || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, ''),
    category: String(input.category || 'Suéteres').trim(),
    price: Math.max(0, Math.round(Number(input.price) || 0)),
    compareAtPrice: input.compareAtPrice ? Math.max(0, Math.round(Number(input.compareAtPrice))) : null,
    shortDescription: String(input.shortDescription || '').trim(),
    description: String(input.description || '').trim(),
    story: String(input.story || '').trim(),
    composition: String(input.composition || '').trim(),
    care: String(input.care || '').trim(),
    fit: String(input.fit || '').trim(),
    garmentType: input.garmentType === 'hoodie' ? 'hoodie' : 'crewneck',
    images: Array.isArray(input.images) ? input.images.filter((img) => typeof img === 'string' && img.trim()) : [],
    colors: Array.isArray(input.colors)
      ? input.colors
          .filter((c) => c && c.name && c.hex)
          .map((c) => ({ name: String(c.name).trim(), hex: String(c.hex).trim() }))
      : [],
    sizes: Array.isArray(input.sizes)
      ? input.sizes.map((s) => String(s).trim()).filter(Boolean)
      : [],
    badge: input.badge ? String(input.badge).trim() : null,
    featured: Boolean(input.featured),
    isNew: Boolean(input.isNew),
    bestseller: Boolean(input.bestseller),
    stock: Math.max(0, Math.round(Number(input.stock) || 0)),
    active: input.active !== false,
    personalizable: input.personalizable !== false,
    printAreas: input.printAreas || {
      front: { x: 29, y: 27, width: 42, height: 38 },
      back: { x: 27, y: 24, width: 46, height: 44 },
    },
  }
}

function productSchema() {
  return z.object({
    name: z.string().trim().min(2).max(80),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug inválido'),
    category: z.string().trim().min(2).max(40),
    price: z.number().int().min(1000),
    images: z.array(z.string().min(1)).min(1, 'Agrega al menos una imagen'),
    colors: z.array(z.object({ name: z.string().min(1), hex: z.string().min(3) })).min(1),
    sizes: z.array(z.string().min(1)).min(1),
    stock: z.number().int().min(0),
    garmentType: z.enum(['crewneck', 'hoodie']),
    printAreas: z.object({
      front: z.object({ x: z.number(), y: z.number(), width: z.number(), height: z.number() }),
      back: z.object({ x: z.number(), y: z.number(), width: z.number(), height: z.number() }),
    }),
  }).passthrough()
}

const designElementSchema = z.object({
  id: z.string().max(80),
  type: z.enum(['image', 'text']),
  x: z.number().min(-5000).max(5000),
  y: z.number().min(-5000).max(5000),
  width: z.number().min(1).max(200).optional().default(30),
  rotation: z.number().min(-720).max(720).optional().default(0),
  opacity: z.number().min(0).max(1).optional().default(1),
  zIndex: z.number().int().min(0).max(99).optional().default(1),
  src: z.string().max(500).optional(),
  aspect: z.number().min(0.1).max(10).optional().default(1),
  text: z.string().max(200).optional(),
  fontFamily: z.string().max(80).optional(),
  fontSize: z.number().min(2).max(60).optional(),
  color: z.string().max(30).optional(),
  fontWeight: z.union([z.number(), z.string()]).optional(),
  fontStyle: z.string().max(20).optional(),
  letterSpacing: z.number().min(-5).max(20).optional(),
  textAlign: z.enum(['left', 'center', 'right']).optional(),
})

const personalizationSchema = z.object({
  side: z.enum(['front', 'back']).default('front'),
  sides: z
    .object({
      front: z.array(designElementSchema).max(30).default([]),
      back: z.array(designElementSchema).max(30).default([]),
    })
    .optional(),
  elements: z.array(designElementSchema).max(30).optional(),
  color: z.string().max(30).optional(),
  colorName: z.string().max(50).optional(),
  garmentType: z.enum(['crewneck', 'hoodie']).optional(),
  printAreas: z
    .object({
      front: z.object({ x: z.number(), y: z.number(), width: z.number(), height: z.number() }),
      back: z.object({ x: z.number(), y: z.number(), width: z.number(), height: z.number() }),
    })
    .optional(),
  notes: z.string().max(300).optional(),
})

function sanitizeElements(elements = []) {
  return elements.map((element) => {
    if (element.type === 'image') {
      const src = String(element.src || '')
      const safeSrc = src.startsWith('/uploads/') || src.startsWith('/images/') ? src : ''
      return { ...element, src: safeSrc, text: undefined }
    }
    return {
      ...element,
      text: String(element.text || '').slice(0, 200),
      src: undefined,
    }
  })
}

const orderSchema = z.object({
  customer: z.object({
    name: z.string().trim().min(2).max(100),
    phone: z.string().trim().min(7).max(30),
    email: z.string().trim().email().max(150).or(z.literal('')).optional(),
    address: z.string().trim().min(5).max(200),
    city: z.string().trim().min(2).max(80),
    notes: z.string().trim().max(500).optional(),
  }),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        size: z.string().min(1).max(10),
        colorName: z.string().min(1).max(50),
        quantity: z.number().int().min(1).max(10),
        personalization: personalizationSchema.optional(),
      }),
    )
    .min(1)
    .max(20),
  paymentMethod: z.enum(['whatsapp', 'transferencia', 'contraentrega']).default('whatsapp'),
  shippingMethod: z.enum(['envio', 'recogida']).default('envio'),
})

const settingsSchema = z
  .object({
    whatsapp: z.string().trim().min(7).max(20),
    email: z.string().trim().email().max(150),
    instagram: z.string().trim().max(200),
    tiktok: z.string().trim().max(200),
    city: z.string().trim().max(100),
    address: z.string().trim().max(160),
    shippingCost: z.number().int().min(0).max(1000000),
    freeShippingThreshold: z.number().int().min(0).max(10000000),
    announcement: z.string().trim().max(200),
  })
  .partial()

function publicProduct(product) {
  return {
    ...product,
    available: product.stock > 0,
  }
}

function publicSettings(current) {
  return {
    whatsapp: current.whatsapp,
    email: current.email,
    instagram: current.instagram,
    tiktok: current.tiktok,
    city: current.city,
    address: current.address,
    shippingCost: current.shippingCost,
    freeShippingThreshold: current.freeShippingThreshold,
    announcement: current.announcement,
  }
}

function generateOrderNumber() {
  const date = new Date()
  const stamp = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`
  return `AN-${stamp}-${Math.floor(1000 + Math.random() * 9000)}`
}

// ---------------- Público ----------------

// Inicializa store (necesario en serverless / cold start)
app.use(async (_req, _res, next) => {
  try {
    await ensureStore()
    next()
  } catch (err) {
    next(err)
  }
})

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'anaika-store', paymentProvider })
})

app.get('/api/products', async (req, res) => {
  const current = await readStore()
  const { category, q, sort, available } = req.query
  let products = current.products.filter((product) => product.active)
  if (category) {
    products = products.filter((product) => product.category.toLowerCase() === String(category).toLowerCase())
  }
  if (q) {
    const term = String(q).toLowerCase()
    products = products.filter((product) =>
      `${product.name} ${product.shortDescription} ${product.category}`.toLowerCase().includes(term),
    )
  }
  if (available === 'true') products = products.filter((product) => product.stock > 0)
  if (sort === 'price-asc') products = [...products].sort((a, b) => a.price - b.price)
  else if (sort === 'price-desc') products = [...products].sort((a, b) => b.price - a.price)
  else if (sort === 'new') products = [...products].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  res.json({ products: products.map(publicProduct) })
})

app.get('/api/products/:slug', async (req, res) => {
  const current = await readStore()
  const product = current.products.find(
    (item) => item.active && (item.slug === req.params.slug || item.id === req.params.slug),
  )
  if (!product) return res.status(404).json({ error: 'Producto no encontrado.' })
  res.json({ product: publicProduct(product) })
})

app.get('/api/settings', async (_req, res) => {
  const s = await readStore(); res.json({ settings: publicSettings(s.settings) })
})

app.post('/api/uploads', (req, res) => {
  upload.single('image')(req, res, async (error) => {
    if (error) {
      const message =
        error.code === 'LIMIT_FILE_SIZE'
          ? 'La imagen supera el máximo de 8 MB.'
          : error.message || 'No pudimos cargar la imagen.'
      return res.status(400).json({ error: message })
    }
    if (!req.file) return res.status(400).json({ error: 'Selecciona una imagen.' })
    const buffer = req.file.buffer
    if (!hasValidSignature(buffer, req.file.mimetype)) {
      return res.status(400).json({ error: 'El archivo no es una imagen válida.' })
    }
    const extension =
      req.file.mimetype === 'image/png' ? 'png' : req.file.mimetype === 'image/webp' ? 'webp' : 'jpg'
    const filename = `${Date.now()}-${crypto.randomUUID()}.${extension}`
    try {
      const url = await saveUpload(filename, buffer, req.file.mimetype)
      res.status(201).json({ url })
    } catch (err) {
      console.error('[upload]', err)
      res.status(500).json({ error: 'No pudimos guardar la imagen.' })
    }
  })
})

// Sirve uploads desde el store (Netlify Blobs) o disco local
app.get('/uploads/:filename', async (req, res) => {
  const filename = String(req.params.filename || '')
  if (!/^[a-zA-Z0-9._-]+$/.test(filename)) return res.status(400).json({ error: 'Nombre inválido.' })
  try {
    const file = await readUpload(filename)
    if (!file) return res.status(404).json({ error: 'Archivo no encontrado.' })
    res.setHeader('Content-Type', file.contentType)
    res.setHeader('Cache-Control', 'public, max-age=604800')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.send(file.buffer)
  } catch (err) {
    console.error('[upload-read]', err)
    res.status(500).json({ error: 'No pudimos cargar la imagen.' })
  }
})

app.post('/api/orders', async (req, res) => {
  const parsed = orderSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: 'Revisa los datos del pedido.', details: parsed.error.flatten() })
  }

  const payload = parsed.data
  const current = await readStore()
  const stockNeeded = new Map()
  const items = []

  for (const item of payload.items) {
    const product = current.products.find((candidate) => candidate.id === item.productId && candidate.active)
    if (!product) return res.status(400).json({ error: 'Uno de los productos ya no está disponible.' })
    if (!product.sizes.includes(item.size)) {
      return res.status(400).json({ error: `La talla ${item.size} no está disponible para ${product.name}.` })
    }
    const color = product.colors.find(
      (candidate) => candidate.name.toLowerCase() === item.colorName.toLowerCase(),
    )
    if (!color) return res.status(400).json({ error: `El color seleccionado no está disponible para ${product.name}.` })

    const requested = (stockNeeded.get(product.id) || 0) + item.quantity
    stockNeeded.set(product.id, requested)
    if (requested > product.stock) {
      return res.status(409).json({ error: `No hay suficiente inventario de ${product.name}.` })
    }

    const personalization = item.personalization
      ? {
          side: item.personalization.side,
          sides: {
            front: sanitizeElements(item.personalization.sides?.front || []),
            back: sanitizeElements(item.personalization.sides?.back || []),
          },
          color: color.hex,
          colorName: color.name,
          garmentType: product.garmentType,
          printAreas: product.printAreas,
          notes: item.personalization.notes,
        }
      : null

    items.push({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.images[0],
      size: item.size,
      color: { name: color.name, hex: color.hex },
      quantity: item.quantity,
      unitPrice: product.price,
      lineTotal: product.price * item.quantity,
      personalization,
    })
  }

  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0)
  const shippingCost =
    payload.shippingMethod === 'recogida' || subtotal >= current.settings.freeShippingThreshold
      ? 0
      : current.settings.shippingCost
  const total = subtotal + shippingCost
  const orderNumber = generateOrderNumber()
  const payment = await createPaymentIntent({
    orderNumber,
    amount: total,
    currency: 'COP',
  })

  const order = {
    id: `ord_${crypto.randomUUID()}`,
    orderNumber,
    customer: payload.customer,
    items,
    subtotal,
    shippingCost,
    total,
    paymentMethod: payload.paymentMethod,
    payment,
    shippingMethod: payload.shippingMethod,
    status: 'pendiente',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }

  for (const item of items) {
    const product = current.products.find((candidate) => candidate.id === item.productId)
    if (product) product.stock = Math.max(0, product.stock - item.quantity)
  }
  current.orders.unshift(order)
  await writeStore(current)

  res.status(201).json({ order, whatsapp: publicSettings(current.settings).whatsapp })
})

app.post('/api/subscribers', async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Ingresa un correo válido.' })
  }
  const current = await readStore()
  if (current.subscribers.some((item) => item.email === email)) {
    return res.status(200).json({ message: 'Ya estás en la lista.' })
  }
  current.subscribers.push({ email, createdAt: new Date().toISOString() })
  await writeStore(current)
  res.status(201).json({ message: 'Ahora haces parte de la lista ANAIKA.' })
})

app.post('/api/contact', async (req, res) => {
  const name = String(req.body?.name || '').trim()
  const email = String(req.body?.email || '').trim()
  const message = String(req.body?.message || '').trim()
  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 5) {
    return res.status(400).json({ error: 'Completa todos los campos para enviar tu mensaje.' })
  }
  const current = await readStore()
  current.messages.unshift({
    id: `msg_${crypto.randomUUID()}`,
    name,
    email,
    message: message.slice(0, 1500),
    createdAt: new Date().toISOString(),
    read: false,
  })
  await writeStore(current)
  res.status(201).json({ message: 'Mensaje enviado. Te responderemos muy pronto.' })
})

app.get('/sitemap.xml', async (req, res) => {
  const current = await readStore()
  const base = `${req.protocol}://${req.get('host')}`
  const staticRoutes = ['/', '/tienda', '/personalizar', '/nosotros', '/contacto', '/preguntas-frecuentes', '/envios', '/cambios']
  const urls = [
    ...staticRoutes.map((route) => `<url><loc>${base}${route}</loc></url>`),
    ...current.products
      .filter((product) => product.active)
      .map((product) => `<url><loc>${base}/producto/${product.slug}</loc></url>`),
  ].join('')
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`)
})

// ---------------- Administración ----------------

app.post('/api/admin/login', (req, res) => {
  const email = String(req.body?.email || '')
  const password = String(req.body?.password || '')
  if (!verifyCredentials(email, password)) {
    return res.status(401).json({ error: 'Correo o contraseña incorrectos.' })
  }
  res.json({ token: createToken(adminEmail()), email: adminEmail() })
})

app.get('/api/admin/me', (req, res) => {
  const header = req.headers.authorization || ''
  const payload = verifyToken(header.startsWith('Bearer ') ? header.slice(7) : '')
  if (!payload) return res.status(401).json({ error: 'No autorizado.' })
  res.json({ email: payload.sub })
})

app.get('/api/admin/products', requireAdmin, async (_req, res) => {
  const s = await readStore(); res.json({ products: s.products })
})

app.post('/api/admin/products', requireAdmin, async (req, res) => {
  const normalized = normalizeProductInput(req.body)
  const parsed = productSchema().safeParse(normalized)
  if (!parsed.success) return res.status(400).json({ error: 'Producto inválido.', details: parsed.error.flatten() })
  const current = await readStore()
  if (current.products.some((product) => product.slug === normalized.slug)) {
    return res.status(409).json({ error: 'Ya existe un producto con ese slug.' })
  }
  const product = {
    ...normalized,
    id: `prd_${crypto.randomUUID()}`,
    createdAt: new Date().toISOString(),
  }
  current.products.unshift(product)
  await writeStore(current)
  res.status(201).json({ product })
})

app.put('/api/admin/products/:id', requireAdmin, async (req, res) => {
  const current = await readStore()
  const index = current.products.findIndex((product) => product.id === req.params.id)
  if (index === -1) return res.status(404).json({ error: 'Producto no encontrado.' })
  const normalized = normalizeProductInput(req.body)
  const parsed = productSchema().safeParse(normalized)
  if (!parsed.success) return res.status(400).json({ error: 'Producto inválido.', details: parsed.error.flatten() })
  if (current.products.some((product) => product.slug === normalized.slug && product.id !== req.params.id)) {
    return res.status(409).json({ error: 'Ya existe otro producto con ese slug.' })
  }
  current.products[index] = { ...current.products[index], ...normalized }
  await writeStore(current)
  res.json({ product: current.products[index] })
})

app.delete('/api/admin/products/:id', requireAdmin, async (req, res) => {
  const current = await readStore()
  const index = current.products.findIndex((product) => product.id === req.params.id)
  if (index === -1) return res.status(404).json({ error: 'Producto no encontrado.' })
  current.products.splice(index, 1)
  await writeStore(current)
  res.json({ ok: true })
})

app.get('/api/admin/orders', requireAdmin, async (_req, res) => {
  const s = await readStore(); res.json({ orders: s.orders })
})

app.patch('/api/admin/orders/:id', requireAdmin, async (req, res) => {
  const status = String(req.body?.status || '')
  const allowed = ['pendiente', 'confirmado', 'en producción', 'enviado', 'entregado', 'cancelado']
  if (!allowed.includes(status)) return res.status(400).json({ error: 'Estado no válido.' })
  const current = await readStore()
  const order = current.orders.find((item) => item.id === req.params.id)
  if (!order) return res.status(404).json({ error: 'Pedido no encontrado.' })
  order.status = status
  order.updatedAt = new Date().toISOString()
  await writeStore(current)
  res.json({ order })
})

app.get('/api/admin/designs', requireAdmin, async (_req, res) => {
  const current = await readStore()
  const designs = current.orders.flatMap((order) =>
    order.items
      .filter((item) => item.personalization)
      .map((item) => ({
        orderNumber: order.orderNumber,
        orderId: order.id,
        customer: order.customer,
        status: order.status,
        createdAt: order.createdAt,
        productName: item.name,
        size: item.size,
        color: item.color,
        personalization: {
          ...item.personalization,
          hasFront: (item.personalization.sides?.front?.length || 0) > 0,
          hasBack: (item.personalization.sides?.back?.length || 0) > 0,
        },
      })),
  )
  res.json({ designs })
})

app.get('/api/admin/stats', requireAdmin, async (_req, res) => {
  const current = await readStore()
  const activeOrders = current.orders.filter((order) => order.status !== 'cancelado')
  res.json({
    stats: {
      orders: current.orders.length,
      pending: current.orders.filter((order) => ['pendiente', 'confirmado', 'en producción'].includes(order.status)).length,
      revenue: activeOrders.reduce((sum, order) => sum + order.total, 0),
      products: current.products.length,
      activeProducts: current.products.filter((product) => product.active).length,
      lowStock: current.products.filter((product) => product.stock > 0 && product.stock <= 7).length,
      outOfStock: current.products.filter((product) => product.stock === 0).length,
      subscribers: current.subscribers.length,
      messages: current.messages.length,
      designs: current.orders.reduce(
        (sum, order) => sum + order.items.filter((item) => item.personalization).length,
        0,
      ),
      recentOrders: current.orders.slice(0, 6),
    },
  })
})

app.get('/api/admin/messages', requireAdmin, async (_req, res) => {
  const s = await readStore(); res.json({ messages: s.messages, subscribers: s.subscribers })
})

app.get('/api/admin/settings', requireAdmin, async (_req, res) => {
  const s = await readStore(); res.json({ settings: s.settings })
})

app.put('/api/admin/settings', requireAdmin, async (req, res) => {
  const parsed = settingsSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Configuración inválida.', details: parsed.error.flatten() })
  const current = await readStore()
  current.settings = { ...current.settings, ...parsed.data }
  await writeStore(current)
  res.json({ settings: current.settings })
})

// ---------------- Archivos y SPA ----------------

// En Netlify, /uploads/:filename lo maneja la ruta de arriba (Blobs). En local, servimos el disco.
if (!IS_SERVERLESS) {
  app.use(
    '/uploads',
    express.static(uploadsDir, {
      fallthrough: true,
      maxAge: isProduction ? '7d' : 0,
      setHeaders: (res) => res.setHeader('X-Content-Type-Options', 'nosniff'),
    }),
  )
}

if (fs.existsSync(distDir)) {
  app.use(express.static(distDir, { maxAge: isProduction ? '1h' : 0 }))
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next()
    res.sendFile(path.join(distDir, 'index.html'))
  })
}

app.use((error, _req, res, _next) => {
  console.error('[server]', error)
  if (res.headersSent) return
  res.status(500).json({ error: 'Ocurrió un error inesperado. Intenta de nuevo.' })
})

export { app }

export async function startServer() {
  await ensureStore()
  return app.listen(PORT, () => {
    console.log(`[api] ANAIKA escuchando en http://localhost:${PORT}`)
    if (!fs.existsSync(distDir)) {
      console.log('[api] En desarrollo, abre la tienda desde http://localhost:5173')
    }
  })
}

if (!IS_SERVERLESS) {
  startServer()
}
