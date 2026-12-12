import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Check,
  CheckCircle2,
  Copy,
  MessageCircle,
  Package,
  Printer,
  ShoppingBag,
  Sparkles,
  Truck,
} from 'lucide-react'
import type { Order } from '../types'
import { formatCOP, whatsappUrl } from '../lib/format'
import { useSettings } from '../context/SettingsContext'
import { useToast } from '../context/ToastContext'
import { Seo } from '../components/ui/Seo'
import { EmptyState } from '../components/ui/Feedback'

interface ConfirmationState {
  order: Order
  whatsapp: string
}

const paymentLabels: Record<Order['paymentMethod'], string> = {
  whatsapp: 'Coordinar por WhatsApp',
  transferencia: 'Transferencia bancaria',
  contraentrega: 'Pago contra entrega',
}

function buildMessage(order: Order) {
  const lines: string[] = []
  lines.push(`Hola ANAIKA, acabo de crear el pedido ${order.orderNumber}.`)
  lines.push('')
  lines.push(`Nombre: ${order.customer.name}`)
  lines.push(`Teléfono: ${order.customer.phone}`)
  if (order.customer.email) lines.push(`Correo: ${order.customer.email}`)
  lines.push(`Ciudad: ${order.customer.city}`)
  lines.push(`${order.shippingMethod === 'envio' ? 'Dirección' : 'Entrega'}: ${order.customer.address}`)
  lines.push(`Pago: ${paymentLabels[order.paymentMethod]}`)
  if (order.customer.notes) lines.push(`Notas: ${order.customer.notes}`)
  lines.push('')
  lines.push('Productos:')
  for (const item of order.items) {
    const design = item.personalization
      ? ` · personalizado (${item.personalization.sides.front.length ? 'frente' : ''}${
          item.personalization.sides.front.length && item.personalization.sides.back.length ? ' + ' : ''
        }${item.personalization.sides.back.length ? 'espalda' : ''})`
      : ''
    lines.push(`• ${item.quantity} × ${item.name} — Talla ${item.size} · ${item.color.name}${design}`)
    lines.push(`  ${formatCOP(item.lineTotal)}`)
  }
  lines.push('')
  lines.push(`Subtotal: ${formatCOP(order.subtotal)}`)
  lines.push(`Envío: ${order.shippingCost === 0 ? 'Gratis' : formatCOP(order.shippingCost)}`)
  lines.push(`Total: ${formatCOP(order.total)}`)
  return lines.join('\n')
}

export function OrderConfirmationPage() {
  const location = useLocation()
  const { settings } = useSettings()
  const { toast } = useToast()
  const [state, setState] = useState<ConfirmationState | null>(() => {
    const fromNav = location.state as ConfirmationState | null
    if (fromNav?.order) return fromNav
    try {
      const stored = sessionStorage.getItem('anaika:last-order')
      if (stored) return JSON.parse(stored) as ConfirmationState
    } catch {
      return null
    }
    return null
  })
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!state) {
      try {
        const stored = sessionStorage.getItem('anaika:last-order')
        if (stored) setState(JSON.parse(stored) as ConfirmationState)
      } catch {
        // sin pedido almacenado
      }
    }
  }, [state])

  const message = useMemo(() => (state ? buildMessage(state.order) : ''), [state])

  if (!state) {
    return (
      <div className="page">
        <div className="container container--narrow">
          <Seo title="Pedido confirmado" description="Resumen de tu pedido ANAIKA." noIndex />
          <EmptyState
            icon={<ShoppingBag size={26} />}
            title="No encontramos un pedido reciente."
            text="Si acabas de comprar, revisa el enlace que te compartimos. También puedes escribirnos por WhatsApp para ayudarte."
            ctaLabel="Volver a la tienda"
            ctaTo="/tienda"
          />
        </div>
      </div>
    )
  }

  const { order } = state
  const phone = state.whatsapp || settings.whatsapp
  const waLink = whatsappUrl(phone, message)

  const copyNumber = async () => {
    try {
      await navigator.clipboard.writeText(order.orderNumber)
      setCopied(true)
      toast('Número de pedido copiado.')
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      toast('No pudimos copiar el número. Escríbelo manualmente.', 'error')
    }
  }

  return (
    <div className="page confirmation-page">
      <Seo title="Pedido confirmado" description="Tu pedido ANAIKA fue creado." noIndex />
      <div className="container container--narrow">
        <div className="confirmation-hero">
          <span className="confirmation-icon">
            <CheckCircle2 size={32} />
          </span>
          <span className="eyebrow">PEDIDO CREADO</span>
          <h1>
            Gracias, <em>{order.customer.name.split(' ')[0]}.</em>
          </h1>
          <p>
            Tu pedido <strong>{order.orderNumber}</strong> quedó registrado. Ahora envíanos el resumen por WhatsApp
            para confirmar los detalles y coordinar el pago.
          </p>
          <div className="confirmation-actions">
            <a href={waLink} target="_blank" rel="noreferrer" className="btn btn--primary btn--large">
              <MessageCircle size={18} /> Confirmar por WhatsApp
            </a>
            <button type="button" className="btn btn--outline" onClick={copyNumber}>
              {copied ? <Check size={16} /> : <Copy size={16} />} {copied ? 'Copiado' : 'Copiar número'}
            </button>
            <button type="button" className="btn btn--ghost" onClick={() => window.print()}>
              <Printer size={16} /> Imprimir
            </button>
          </div>
          <p className="confirmation-hint">
            Si el botón no abre WhatsApp, escríbenos al número{' '}
            <a href={`https://wa.me/${phone}`} target="_blank" rel="noreferrer">
              +{phone}
            </a>{' '}
            con tu número de pedido.
          </p>
        </div>

        <div className="confirmation-grid">
          <section className="confirmation-card">
            <h2>Resumen del pedido</h2>
            <div className="confirmation-items">
              {order.items.map((item, index) => (
                <div className="confirmation-item" key={`${item.productId}-${index}`}>
                  <img src={item.image} alt={item.name} />
                  <div>
                    <strong>{item.name}</strong>
                    <span>
                      {item.quantity} × Talla {item.size} · {item.color.name}
                    </span>
                    {item.personalization ? (
                      <em>
                        <Sparkles size={12} /> Diseño personalizado
                      </em>
                    ) : null}
                  </div>
                  <strong>{formatCOP(item.lineTotal)}</strong>
                </div>
              ))}
            </div>
            <div className="confirmation-totals">
              <div className="summary-row">
                <span>Subtotal</span>
                <strong>{formatCOP(order.subtotal)}</strong>
              </div>
              <div className="summary-row">
                <span>Envío</span>
                <strong>{order.shippingCost === 0 ? 'Gratis' : formatCOP(order.shippingCost)}</strong>
              </div>
              <div className="summary-total">
                <span>Total</span>
                <strong>{formatCOP(order.total)}</strong>
              </div>
            </div>
          </section>

          <aside className="confirmation-card confirmation-card--info">
            <h2>Datos de entrega</h2>
            <dl>
              <div>
                <dt>Nombre</dt>
                <dd>{order.customer.name}</dd>
              </div>
              <div>
                <dt>Teléfono</dt>
                <dd>{order.customer.phone}</dd>
              </div>
              {order.customer.email ? (
                <div>
                  <dt>Correo</dt>
                  <dd>{order.customer.email}</dd>
                </div>
              ) : null}
              <div>
                <dt>Ciudad</dt>
                <dd>{order.customer.city}</dd>
              </div>
              <div>
                <dt>{order.shippingMethod === 'envio' ? 'Dirección' : 'Entrega'}</dt>
                <dd>{order.customer.address}</dd>
              </div>
              <div>
                <dt>Pago</dt>
                <dd>{paymentLabels[order.paymentMethod]}</dd>
              </div>
            </dl>
            {order.customer.notes ? <p className="confirmation-notes">“{order.customer.notes}”</p> : null}

            <div className="confirmation-next">
              <h3>Qué sigue</h3>
              <ol>
                <li>
                  <span>
                    <MessageCircle size={15} />
                  </span>
                  Confirma tu pedido por WhatsApp.
                </li>
                <li>
                  <span>
                    <Package size={15} />
                  </span>
                  Producimos tu prenda a pedido.
                </li>
                <li>
                  <span>
                    <Truck size={15} />
                  </span>
                  Te compartimos la guía de envío.
                </li>
              </ol>
            </div>
          </aside>
        </div>

        <div className="confirmation-footer">
          <Link to="/tienda" className="text-link">
            Seguir explorando la colección
          </Link>
          <span>Guarda este número de pedido: {order.orderNumber}</span>
        </div>
      </div>
    </div>
  )
}
