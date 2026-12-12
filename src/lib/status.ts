import type { OrderStatus } from '../types'

export const orderStatuses: OrderStatus[] = [
  'pendiente',
  'confirmado',
  'en producción',
  'enviado',
  'entregado',
  'cancelado',
]

export function statusTone(status: string): string {
  switch (status) {
    case 'pendiente':
      return 'is-pending'
    case 'confirmado':
      return 'is-confirmed'
    case 'en producción':
      return 'is-production'
    case 'enviado':
      return 'is-shipped'
    case 'entregado':
      return 'is-delivered'
    case 'cancelado':
      return 'is-cancelled'
    default:
      return ''
  }
}

export function paymentLabel(method: string): string {
  if (method === 'transferencia') return 'Transferencia'
  if (method === 'contraentrega') return 'Contra entrega'
  return 'WhatsApp'
}
