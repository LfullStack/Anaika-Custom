import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Banknote,
  Check,
  LoaderCircle,
  Lock,
  MessageCircle,
  Package,
  ShieldCheck,
  Store,
  Truck,
} from 'lucide-react'
import type { CartItem, Customer } from '../types'
import { useCart } from '../context/CartContext'
import { useSettings } from '../context/SettingsContext'
import { useToast } from '../context/ToastContext'
import { api } from '../lib/api'
import { formatCOP } from '../lib/format'
import { validateCheckout } from '../lib/validation'
import type { CheckoutErrors, CheckoutValues } from '../lib/validation'
import { Seo } from '../components/ui/Seo'
import { Breadcrumbs } from '../components/ui/Breadcrumbs'
import { EmptyState } from '../components/ui/Feedback'
import { DesignPreview } from '../components/customizer/DesignPreview'

type ShippingMethod = 'envio' | 'recogida'
type PaymentMethod = 'whatsapp' | 'transferencia' | 'contraentrega'

export function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart()
  const { settings } = useSettings()
  const { toast } = useToast()
  const navigate = useNavigate()

  const [values, setValues] = useState<CheckoutValues>({
    name: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    notes: '',
  })
  const [shipping, setShipping] = useState<ShippingMethod>('envio')
  const [payment, setPayment] = useState<PaymentMethod>('whatsapp')
  const [errors, setErrors] = useState<CheckoutErrors>({})
  const [accepted, setAccepted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')

  const shippingCost = useMemo(() => {
    if (shipping === 'recogida') return 0
    return subtotal >= settings.freeShippingThreshold ? 0 : settings.shippingCost
  }, [shipping, subtotal, settings])

  const total = subtotal + shippingCost

  const setField = (field: keyof CheckoutValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }))
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setServerError('')
    const nextErrors = validateCheckout(values, shipping)
    setErrors(nextErrors)
    if (!accepted) {
      toast('Debes aceptar la política de cambios para continuar.', 'error')
    }
    if (Object.keys(nextErrors).length || !accepted) return

    setSubmitting(true)
    try {
      const customer: Customer = {
        name: values.name.trim(),
        phone: values.phone.trim(),
        email: values.email.trim() || undefined,
        address: shipping === 'recogida' ? 'Recogida en atelier' : values.address.trim(),
        city: values.city.trim(),
        notes: values.notes.trim() || undefined,
      }
      const payload = {
        customer,
        items: items.map((item: CartItem) => ({
          productId: item.productId,
          size: item.size,
          colorName: item.color.name,
          quantity: item.quantity,
          personalization: item.personalization,
        })),
        paymentMethod: payment,
        shippingMethod: shipping,
      }
      const result = await api.createOrder(payload)
      try {
        sessionStorage.setItem(
          'anaika:last-order',
          JSON.stringify({ order: result.order, whatsapp: result.whatsapp }),
        )
      } catch {
        // El resumen también se comparte por estado de navegación.
      }
      clearCart()
      navigate('/pedido-confirmado', { state: { order: result.order, whatsapp: result.whatsapp } })
    } catch (error) {
      setServerError(error instanceof Error ? error.message : 'No pudimos crear tu pedido.')
    } finally {
      setSubmitting(false)
    }
  }

  if (!items.length) {
    return (
      <div className="page">
        <div className="container container--narrow">
          <Seo title="Checkout" description="Finaliza tu pedido ANAIKA." noIndex />
          <Breadcrumbs items={[{ label: 'Inicio', to: '/' }, { label: 'Checkout' }]} />
          <EmptyState
            icon={<Package size={26} />}
            title="No hay nada para finalizar todavía."
            text="Tu bolsa está vacía. Añade una prenda o crea un diseño para continuar."
            ctaLabel="Ir a la tienda"
            ctaTo="/tienda"
          />
        </div>
      </div>
    )
  }

  return (
    <div className="page checkout-page">
      <Seo title="Checkout" description="Completa tus datos y confirma tu pedido ANAIKA." noIndex />
      <div className="container">
        <Breadcrumbs items={[{ label: 'Inicio', to: '/' }, { label: 'Mi bolsa', to: '/carrito' }, { label: 'Checkout' }]} />
        <div className="page-head checkout-head">
          <div>
            <span className="eyebrow">ÚLTIMO PASO</span>
            <h1>
              Finaliza tu <em>pedido.</em>
            </h1>
          </div>
          <p>Completamos los detalles juntos por WhatsApp antes de producir tu prenda.</p>
        </div>

        <form className="checkout-layout" onSubmit={submit} noValidate>
          <div className="checkout-form">
            <section className="form-card">
              <div className="form-card__head">
                <span className="form-step">01</span>
                <div>
                  <h2>Datos de contacto</h2>
                  <p>Para confirmar tu pedido y coordinar la entrega.</p>
                </div>
              </div>
              <div className="form-grid">
                <label className={`field ${errors.name ? 'has-error' : ''}`}>
                  <span>Nombre completo *</span>
                  <input
                    type="text"
                    value={values.name}
                    onChange={(event) => setField('name', event.target.value)}
                    autoComplete="name"
                    placeholder="Tu nombre y apellido"
                    aria-invalid={Boolean(errors.name)}
                  />
                  {errors.name ? <em className="field-error">{errors.name}</em> : null}
                </label>
                <label className={`field ${errors.phone ? 'has-error' : ''}`}>
                  <span>Teléfono / WhatsApp *</span>
                  <input
                    type="tel"
                    value={values.phone}
                    onChange={(event) => setField('phone', event.target.value)}
                    autoComplete="tel"
                    placeholder="300 000 0000"
                    aria-invalid={Boolean(errors.phone)}
                  />
                  {errors.phone ? <em className="field-error">{errors.phone}</em> : null}
                </label>
                <label className={`field ${errors.email ? 'has-error' : ''}`}>
                  <span>Correo electrónico (opcional)</span>
                  <input
                    type="email"
                    value={values.email}
                    onChange={(event) => setField('email', event.target.value)}
                    autoComplete="email"
                    placeholder="tu@correo.com"
                    aria-invalid={Boolean(errors.email)}
                  />
                  {errors.email ? <em className="field-error">{errors.email}</em> : null}
                </label>
                <label className={`field ${errors.city ? 'has-error' : ''}`}>
                  <span>Ciudad *</span>
                  <input
                    type="text"
                    value={values.city}
                    onChange={(event) => setField('city', event.target.value)}
                    autoComplete="address-level2"
                    placeholder="Cartagena"
                    aria-invalid={Boolean(errors.city)}
                  />
                  {errors.city ? <em className="field-error">{errors.city}</em> : null}
                </label>
              </div>
            </section>

            <section className="form-card">
              <div className="form-card__head">
                <span className="form-step">02</span>
                <div>
                  <h2>Entrega</h2>
                  <p>Elige cómo quieres recibir tu pedido.</p>
                </div>
              </div>
              <div className="option-cards">
                <label className={`option-card ${shipping === 'envio' ? 'is-active' : ''}`}>
                  <input
                    type="radio"
                    name="shipping"
                    value="envio"
                    checked={shipping === 'envio'}
                    onChange={() => setShipping('envio')}
                  />
                  <Truck size={20} />
                  <span>
                    <strong>Envío a domicilio</strong>
                    <em>Transportadora a toda Colombia · 2 a 5 días hábiles</em>
                  </span>
                  <span className="option-card__price">
                    {subtotal >= settings.freeShippingThreshold ? 'Gratis' : formatCOP(settings.shippingCost)}
                  </span>
                </label>
                <label className={`option-card ${shipping === 'recogida' ? 'is-active' : ''}`}>
                  <input
                    type="radio"
                    name="shipping"
                    value="recogida"
                    checked={shipping === 'recogida'}
                    onChange={() => setShipping('recogida')}
                  />
                  <Store size={20} />
                  <span>
                    <strong>Recoger en atelier</strong>
                    <em>{settings.address}</em>
                  </span>
                  <span className="option-card__price">Gratis</span>
                </label>
              </div>

              {shipping === 'envio' ? (
                <label className={`field ${errors.address ? 'has-error' : ''}`}>
                  <span>Dirección de entrega *</span>
                  <input
                    type="text"
                    value={values.address}
                    onChange={(event) => setField('address', event.target.value)}
                    autoComplete="street-address"
                    placeholder="Calle, carrera, número, apartamento…"
                    aria-invalid={Boolean(errors.address)}
                  />
                  {errors.address ? <em className="field-error">{errors.address}</em> : null}
                </label>
              ) : null}

              <label className="field">
                <span>Notas para el pedido (opcional)</span>
                <textarea
                  value={values.notes}
                  onChange={(event) => setField('notes', event.target.value)}
                  rows={3}
                  maxLength={500}
                  placeholder="Instrucciones de entrega, referencias o detalles que debamos saber."
                />
              </label>
            </section>

            <section className="form-card">
              <div className="form-card__head">
                <span className="form-step">03</span>
                <div>
                  <h2>Forma de pago</h2>
                  <p>Coordinamos el pago contigo después de confirmar el pedido.</p>
                </div>
              </div>
              <div className="payment-options">
                <label className={`payment-option ${payment === 'whatsapp' ? 'is-active' : ''}`}>
                  <input
                    type="radio"
                    name="payment"
                    checked={payment === 'whatsapp'}
                    onChange={() => setPayment('whatsapp')}
                  />
                  <MessageCircle size={20} />
                  <span>
                    <strong>Coordinar por WhatsApp</strong>
                    <em>Transferencia, Nequi o el medio que acordemos.</em>
                  </span>
                  {payment === 'whatsapp' ? <Check size={16} /> : null}
                </label>
                <label className={`payment-option ${payment === 'transferencia' ? 'is-active' : ''}`}>
                  <input
                    type="radio"
                    name="payment"
                    checked={payment === 'transferencia'}
                    onChange={() => setPayment('transferencia')}
                  />
                  <Banknote size={20} />
                  <span>
                    <strong>Transferencia bancaria</strong>
                    <em>Te compartimos los datos al confirmar.</em>
                  </span>
                  {payment === 'transferencia' ? <Check size={16} /> : null}
                </label>
                <label className={`payment-option ${payment === 'contraentrega' ? 'is-active' : ''}`}>
                  <input
                    type="radio"
                    name="payment"
                    checked={payment === 'contraentrega'}
                    onChange={() => setPayment('contraentrega')}
                  />
                  <Package size={20} />
                  <span>
                    <strong>Pago contra entrega</strong>
                    <em>Disponible en ciudades principales.</em>
                  </span>
                  {payment === 'contraentrega' ? <Check size={16} /> : null}
                </label>
              </div>
              <p className="payment-note">
                <Lock size={14} /> No procesamos pagos en línea todavía. ANAIKA confirmará contigo antes de producir.
              </p>
            </section>

            <label className="checkbox checkbox--terms">
              <input type="checkbox" checked={accepted} onChange={(event) => setAccepted(event.target.checked)} />
              <span>
                Acepto la{' '}
                <Link to="/cambios" target="_blank">
                  política de cambios y devoluciones
                </Link>{' '}
                y entiendo que las prendas personalizadas se producen a pedido.
              </span>
            </label>

            {serverError ? (
              <div className="form-alert" role="alert">
                {serverError}
              </div>
            ) : null}

            <button type="submit" className="btn btn--primary btn--large btn--full checkout-submit" disabled={submitting}>
              {submitting ? (
                <>
                  <LoaderCircle size={17} className="spin" /> Creando tu pedido…
                </>
              ) : (
                <>
                  Confirmar pedido · {formatCOP(total)} <ArrowRight size={17} />
                </>
              )}
            </button>
            <p className="checkout-legal">
              Al confirmar, creamos tu pedido y te mostramos el resumen para enviarlo por WhatsApp. No se realiza ningún
              cobro en este paso.
            </p>
          </div>

          <aside className="checkout-summary" aria-label="Resumen del pedido">
            <div className="checkout-summary__head">
              <h2>Tu pedido</h2>
              <span>{items.reduce((sum, item) => sum + item.quantity, 0)} piezas</span>
            </div>
            <div className="checkout-summary__items">
              {items.map((item) => (
                <div className="checkout-item" key={item.key}>
                  <div className="checkout-item__media">
                    {item.personalization ? (
                      <DesignPreview design={item.personalization} />
                    ) : (
                      <img src={item.image} alt={item.name} />
                    )}
                    <span className="checkout-item__qty">{item.quantity}</span>
                  </div>
                  <div className="checkout-item__body">
                    <strong>{item.name}</strong>
                    <span>
                      {item.size} · {item.color.name}
                    </span>
                    {item.personalization ? <em>Diseño personalizado</em> : null}
                  </div>
                  <strong className="checkout-item__price">{formatCOP(item.unitPrice * item.quantity)}</strong>
                </div>
              ))}
            </div>
            <div className="checkout-summary__totals">
              <div className="summary-row">
                <span>Subtotal</span>
                <strong>{formatCOP(subtotal)}</strong>
              </div>
              <div className="summary-row">
                <span>{shipping === 'envio' ? 'Envío' : 'Recogida'}</span>
                <strong>{shippingCost === 0 ? 'Gratis' : formatCOP(shippingCost)}</strong>
              </div>
              <div className="summary-total">
                <span>Total</span>
                <strong>{formatCOP(total)}</strong>
              </div>
            </div>
            <div className="checkout-summary__perks">
              <span>
                <ShieldCheck size={15} /> Producción a pedido
              </span>
              <span>
                <Truck size={15} /> Envíos a toda Colombia
              </span>
              <span>
                <MessageCircle size={15} /> Acompañamiento por WhatsApp
              </span>
            </div>
            <Link to="/carrito" className="text-link checkout-summary__back">
              ← Volver a la bolsa
            </Link>
          </aside>
        </form>
      </div>
    </div>
  )
}
