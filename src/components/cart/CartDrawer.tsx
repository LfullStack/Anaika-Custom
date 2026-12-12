import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { ArrowRight, ShoppingBag, Trash2, X } from 'lucide-react'
import { useCart } from '../../context/CartContext'
import { useSettings } from '../../context/SettingsContext'
import { useEscape, useLockBody } from '../../hooks/useUi'
import { formatCOP } from '../../lib/format'
import { DesignPreview } from '../customizer/DesignPreview'
import { QuantityStepper } from '../ui/QuantityStepper'

export function CartDrawer() {
  const { items, count, subtotal, isDrawerOpen, closeDrawer, updateQuantity, removeItem } = useCart()
  const { settings } = useSettings()
  const panelRef = useRef<HTMLDivElement>(null)
  useLockBody(isDrawerOpen)
  useEscape(closeDrawer, isDrawerOpen)

  useEffect(() => {
    if (!isDrawerOpen) return
    const previous = document.activeElement as HTMLElement | null
    const timer = window.setTimeout(() => {
      panelRef.current?.querySelector<HTMLButtonElement>('button')?.focus()
    }, 60)
    return () => {
      window.clearTimeout(timer)
      previous?.focus()
    }
  }, [isDrawerOpen])

  const remaining = Math.max(0, settings.freeShippingThreshold - subtotal)
  const progress = Math.min(100, (subtotal / settings.freeShippingThreshold) * 100)

  return createPortal(
    <div className={`cart-drawer ${isDrawerOpen ? 'is-open' : ''}`} aria-hidden={!isDrawerOpen}>
      <div className="cart-drawer__overlay" onClick={closeDrawer} aria-hidden="true" />
      <aside
        className="cart-drawer__panel"
        role="dialog"
        aria-modal="true"
        aria-label="Tu carrito"
        ref={panelRef}
      >
        <header className="cart-drawer__head">
          <div>
            <span className="eyebrow">TU SELECCIÓN</span>
            <h2>Mi bolsa <span>({count})</span></h2>
          </div>
          <button type="button" className="icon-btn" onClick={closeDrawer} aria-label="Cerrar carrito">
            <X size={20} />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="cart-drawer__empty">
            <span className="cart-drawer__empty-icon">
              <ShoppingBag size={26} />
            </span>
            <h3>Tu bolsa está esperando.</h3>
            <p>Empieza con una prenda en blanco o crea algo completamente tuyo.</p>
            <Link to="/personalizar" className="btn btn--primary" onClick={closeDrawer}>
              Personaliza tu suéter <ArrowRight size={16} />
            </Link>
            <Link to="/tienda" className="text-link" onClick={closeDrawer}>
              Ver la colección
            </Link>
          </div>
        ) : (
          <>
            <div className="cart-drawer__shipping">
              <p>
                {remaining > 0 ? (
                  <>
                    Te faltan <strong>{formatCOP(remaining)}</strong> para el envío gratis.
                  </>
                ) : (
                  <>¡Tu envío es gratis!</>
                )}
              </p>
              <div className="shipping-progress" aria-hidden="true">
                <span style={{ width: `${progress}%` }} />
              </div>
            </div>

            <div className="cart-drawer__items">
              {items.map((item) => {
                const sideLabel = item.personalization
                  ? item.personalization.sides.back.length > 0 && item.personalization.sides.front.length > 0
                    ? 'Frente + espalda'
                    : item.personalization.sides.back.length > 0
                      ? 'Espalda'
                      : 'Frente'
                  : ''
                return (
                  <article className="cart-line" key={item.key}>
                    <div className="cart-line__media">
                      {item.personalization ? (
                        <DesignPreview design={item.personalization} />
                      ) : (
                        <img src={item.image} alt={item.name} />
                      )}
                    </div>
                    <div className="cart-line__body">
                      <div className="cart-line__top">
                        <div>
                          <h3>{item.name}</h3>
                          <p>
                            Talla {item.size} · {item.color.name}
                          </p>
                        </div>
                        <button
                          type="button"
                          className="cart-line__remove"
                          onClick={() => removeItem(item.key)}
                          aria-label={`Eliminar ${item.name}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      {item.personalization ? (
                        <span className="personalized-tag">Diseño personalizado · {sideLabel}</span>
                      ) : null}
                      <div className="cart-line__bottom">
                        <QuantityStepper
                          value={item.quantity}
                          onChange={(value) => updateQuantity(item.key, value)}
                          max={10}
                          compact
                          label={`Cantidad de ${item.name}`}
                        />
                        <strong>{formatCOP(item.unitPrice * item.quantity)}</strong>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>

            <footer className="cart-drawer__foot">
              <div className="cart-total-row">
                <span>Subtotal</span>
                <strong>{formatCOP(subtotal)}</strong>
              </div>
              <p className="cart-drawer__note">
                Envío calculado en el checkout. Diseños personalizados hechos a pedido.
              </p>
              <Link to="/checkout" className="btn btn--primary btn--full" onClick={closeDrawer}>
                Finalizar compra <ArrowRight size={16} />
              </Link>
              <Link to="/carrito" className="btn btn--ghost btn--full" onClick={closeDrawer}>
                Ver mi bolsa
              </Link>
            </footer>
          </>
        )}
      </aside>
    </div>,
    document.body,
  )
}
