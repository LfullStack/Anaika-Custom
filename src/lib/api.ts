const TOKEN_KEY = 'anaika:admin-token'

export class ApiError extends Error {
  status: number
  details?: unknown

  constructor(message: string, status = 500, details?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

export function getToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setToken(token: string | null) {
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token)
    else sessionStorage.removeItem(TOKEN_KEY)
  } catch {
    // sessionStorage puede no estar disponible en modo privado.
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers)
  if (!(options.body instanceof FormData)) headers.set('Content-Type', 'application/json')
  const token = getToken()
  if (token) headers.set('Authorization', `Bearer ${token}`)

  let response: Response
  try {
    response = await fetch(path, { ...options, headers })
  } catch {
    throw new ApiError('No pudimos conectar con la tienda. Revisa tu conexión e intenta de nuevo.', 0)
  }

  const contentType = response.headers.get('content-type') || ''
  const body = contentType.includes('application/json') ? await response.json() : null

  if (!response.ok) {
    if (response.status === 401 && path.startsWith('/api/admin')) setToken(null)
    throw new ApiError(body?.error || 'Ocurrió un error inesperado.', response.status, body?.details)
  }

  return body as T
}

export const api = {
  getProducts: (query = '') => request<{ products: import('../types').Product[] }>(`/api/products${query}`),
  getProduct: (slug: string) =>
    request<{ product: import('../types').Product }>(`/api/products/${encodeURIComponent(slug)}`),
  getSettings: () => request<{ settings: import('../types').StoreSettings }>('/api/settings'),
  createOrder: (payload: unknown) =>
    request<{ order: import('../types').Order; whatsapp: string }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  subscribe: (email: string) =>
    request<{ message: string }>('/api/subscribers', { method: 'POST', body: JSON.stringify({ email }) }),
  contact: (payload: { name: string; email: string; message: string }) =>
    request<{ message: string }>('/api/contact', { method: 'POST', body: JSON.stringify(payload) }),
  uploadImage: (file: File) => {
    const formData = new FormData()
    formData.append('image', file)
    return request<{ url: string }>('/api/uploads', { method: 'POST', body: formData })
  },
  adminLogin: (email: string, password: string) =>
    request<{ token: string; email: string }>('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  adminMe: () => request<{ email: string }>('/api/admin/me'),
  adminProducts: () => request<{ products: import('../types').Product[] }>('/api/admin/products'),
  adminCreateProduct: (product: Partial<import('../types').Product>) =>
    request<{ product: import('../types').Product }>('/api/admin/products', {
      method: 'POST',
      body: JSON.stringify(product),
    }),
  adminUpdateProduct: (id: string, product: Partial<import('../types').Product>) =>
    request<{ product: import('../types').Product }>(`/api/admin/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(product),
    }),
  adminDeleteProduct: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/products/${id}`, { method: 'DELETE' }),
  adminOrders: () => request<{ orders: import('../types').Order[] }>('/api/admin/orders'),
  adminUpdateOrder: (id: string, status: string) =>
    request<{ order: import('../types').Order }>(`/api/admin/orders/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  adminStats: () => request<{ stats: import('../types').AdminStats }>('/api/admin/stats'),
  adminDesigns: () => request<{ designs: import('../types').DesignRecord[] }>('/api/admin/designs'),
  adminMessages: () =>
    request<{
      messages: import('../types').ContactMessage[]
      subscribers: { email: string; createdAt: string }[]
    }>('/api/admin/messages'),
  adminSettings: () => request<{ settings: import('../types').StoreSettings }>('/api/admin/settings'),
  adminUpdateSettings: (settings: Partial<import('../types').StoreSettings>) =>
    request<{ settings: import('../types').StoreSettings }>('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    }),
}
