export function formatCOP(value: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatDate(value: string): string {
  return new Intl.DateTimeFormat('es-CO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value))
}

export function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat('es-CO', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}

export function phoneDigits(value: string): string {
  return value.replace(/\D/g, '')
}

export function whatsappUrl(phone: string, message: string): string {
  return `https://wa.me/${phoneDigits(phone)}?text=${encodeURIComponent(message)}`
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export function shadeColor(hex: string, percent: number): string {
  const clean = hex.replace('#', '')
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean
  const number = Number.parseInt(full, 16)
  if (Number.isNaN(number)) return hex
  const amount = Math.round(2.55 * percent)
  const r = Math.min(255, Math.max(0, (number >> 16) + amount))
  const g = Math.min(255, Math.max(0, ((number >> 8) & 0x00ff) + amount))
  const b = Math.min(255, Math.max(0, (number & 0x0000ff) + amount))
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`
}

export function isLightColor(hex: string): boolean {
  const clean = hex.replace('#', '')
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean
  const number = Number.parseInt(full, 16)
  if (Number.isNaN(number)) return true
  const r = number >> 16
  const g = (number >> 8) & 0x00ff
  const b = number & 0x0000ff
  return (r * 299 + g * 587 + b * 114) / 1000 > 155
}

export function pluralize(count: number, singular: string, plural: string): string {
  return count === 1 ? singular : plural
}
