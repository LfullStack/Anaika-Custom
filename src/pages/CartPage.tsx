import { Link } from 'react-router-dom'
import { ArrowRight, Lock, ShoppingBag, Sparkles, Trash2, Truck } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useSettings } from '../context/SettingsContext'
import { formatCOP } from '../lib/format'
import { Seo } from '../components/ui/Seo'
import { Breadcrumbs } from '../components/ui/Breadcrumbs'
import { QuantityStepper } from '../components/ui/QuantityStepper'
import { DesignPreview } from '../components/customizer/DesignPreview'
import { EmptyState } from '../components/ui/Feedback'

export function CartPage() {
  const { items, subtotal, updateQuantity, removeItem, count } = useCart()
  const { settings } = useSettings()
  const remaining = Math.max(0, settings.freeShippingThreshold - subtotal)
  const shippingEstimate = subtotal >= settings.freeShippingThreshold ? 0 : settings.shippingCost
  const progress = Math.min(100, (subtotal / settings.freeShippingThreshold) * 100)

  return (
    <div className="page cart-page">
      <Seo title="Mi bolsa" description="Revisa las prendas y personalizaciones de tu bolsa ANAIKA." noIndex />
      <div className="container">
        <Breadcrumbs items={[{ label: 'Inicio', to: '/' }, { label: 'Mi bolsa' }]} />
        <div className="page-head cart-head">
          <div>
            <span className="eyebrow">TU SELECCIÓN</span>
            <h1>
              Mi <em>bolsa.</em>
            </h1>
          </div>
          {items.length ? (
            <p>
              {count} {count === 1 ? 'pieza' : 'piezas'} · Revisa cada detalle antes de continuar.
            </p>
          ) : null}
        </div>

        {items.length === 0 ? (
          <EmptyState
            icon={<ShoppingBag size={26} />}
            title="Tu bolsa está esperando."
            text="Añade una prenda base o diseña algo completamente tuyo. Todo empieza con una idea."
            ctaLabel="Ver la colección"
            ctaTo="/tienda"
          >
            <Link to="/personalizar" className="btn btn--outline">
              <Sparkles size={16} /> Personaliza tu suéter
            </Link>
          </EmptyState>
        ) : (
          <div className="cart-layout">
            <div className="cart-lines">
              {remaining > 0 ? (
                <div className="cart-shipping-bar">
                  <div>
                    <Truck size={17} />
                    <p>
                      Te faltan <strong>{formatCOP(remaining)}</strong> para el envío gratis.
                    </p>
                  </div>
                  <div className="shipping-progress" aria-hidden="true">
                    <span style={{ width: `${progress}%` }} />
                  </div>
                </div>
              ) : (
                <div className="cart-shipping-bar cart-shipping-bar--done">
                  <div>
                    <Truck size={17} />
                    <p>¡Tu envío es gratis!</p>
                  </div>
                </div>
              )}

              {items.map((item) => {
                const hasDesign = Boolean(item.personalization)
                const sides = item.personalization?.sides
                const sideLabel =
                  sides && sides.back.length > 0 && sides.front.length > 0
                    ? 'Frente + espalda'
                    : sides && sides.back.length > 0
                      ? 'Espalda'
                      : 'Frente'
                return (
                  <article className="cart-page-line" key={item.key}>
                    <div className="cart-page-line__media">
                      {item.personalization ? (
                        <DesignPreview design={item.personalization} />
                      ) : (
                        <Link to={`/producto/${item.slug}`}>
                          <img src={item.image} alt={item.name} />
                        </Link>
                      )}
                    </div>
                    <div className="cart-page-line__body">
                      <div className="cart-page-line__top">
                        <div>
                          <span className="eyebrow">{hasDesign ? 'PIEZA PERSONALIZADA' : 'PRENDA BASE'}</span>
                          <h2>
                            <Link to={`/producto/${item.slug}`}>{item.name}</Link>
                          </h2>
                          <p>
                            Talla <strong>{item.size}</strong> · {item.color.name}
                          </p>
                        </div>
                        <button
                          type="button"
                          className="cart-page-line__remove"
                          onClick={() => removeItem(item.key)}
                          aria-label={`Eliminar ${item.name}`}
                        >
                          <Trash2 size={16} /> <span>Eliminar</span>
                        </button>
                      </div>

                      {hasDesign ? (
                        <div className="cart-page-line__design">
                          <span className="personalized-tag">
                            <Sparkles size={13} /> Diseño personalizado · {sideLabel}
                          </span>
                          <Link to={`/personalizar?product=${item.slug}`} className="text-link">
                            Editar diseño <ArrowRight size={13} />
                          </Link>
                        </div>
                      ) : (
                        <Link to={`/personalizar?product=${item.slug}`} className="cart-page-line__upsell">
                          <Sparkles size={14} /> ¿Quieres personalizarla? Abre el editor
                        </Link>
                      )}

                      <div className="cart-page-line__bottom">
                        <QuantityStepper
                          value={item.quantity}
                          onChange={(value) => updateQuantity(item.key, value)}
                          max={10}
                          label={`Cantidad de ${item.name}`}
                        />
                        <div className="cart-page-line__price">
                          <span>{formatCOP(item.unitPrice)} c/u</span>
                          <strong>{formatCOP(item.unitPrice * item.quantity)}</strong>
                        </div>
                      </div>
                    </div>
                  </article>
                )
              })}

              <div className="cart-continue">
                <Link to="/tienda" className="text-link">
                  ← Seguir explorando
                </Link>
                <span>Los diseños se producen después de confirmar tu pedido.</span>
              </div>
            </div>

            <aside className="cart-summary" aria-label="Resumen de compra">
              <h2>Resumen</h2>
              <div className="summary-row">
                <span>Subtotal</span>
                <strong>{formatCOP(subtotal)}</strong>
              </div>
              <div className="summary-row">
                <span>Envío estimado</span>
                <strong>{shippingEstimate === 0 ? 'Gratis' : formatCOP(shippingEstimate)}</strong>
              </div>
              <p className="summary-note">
                El costo final del envío se calcula en el checkout según tu ciudad. {remaining > 0 ? `Añade ${formatCOP(remaining)} más para obtener envío gratis.` : 'Tu envío es gratis.'}
              </p>
              <div className="summary-total">
                <span>Total estimado</span>
                <strong>{formatCOP(subtotal + shippingEstimate)}</strong>
              </div>
              <Link to="/checkout" className="btn btn--primary btn--full btn--large">
                Ir al checkout <ArrowRight size={16} />
              </Link>
              <p className="summary-secure">
                <Lock size={13} /> Confirmación segura por WhatsApp
              </p>
              <div className="summary-perks">
                <span>
                  <Truck size={15} /> Envíos a toda Colombia
                </span>
                <span>
                  <Sparkles size={15} /> Personalización incluida
                </span>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  )
}
