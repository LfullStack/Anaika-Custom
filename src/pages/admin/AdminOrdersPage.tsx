import { useCallback, useEffect, useMemo, useState } from 'react'
import { ChevronDown, Eye, MessageCircle, Package, Search, ShoppingBag } from 'lucide-react'
import type { Order, OrderStatus } from '../../types'
import { api } from '../../lib/api'
import { formatCOP, formatDateTime, phoneDigits } from '../../lib/format'
import { orderStatuses, paymentLabel, statusTone } from '../../lib/status'
import { useToast } from '../../context/ToastContext'
import { ErrorState, Loader } from '../../components/ui/Feedback'
import { Modal } from '../../components/ui/Modal'
import { DesignPreview } from '../../components/customizer/DesignPreview'

export function AdminOrdersPage() {
  const { toast } = useToast()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'todos' | OrderStatus>('todos')
  const [selected, setSelected] = useState<Order | null>(null)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await api.adminOrders()
      setOrders(result.orders)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No pudimos cargar los pedidos.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const updateStatus = async (order: Order, status: OrderStatus) => {
    setUpdatingId(order.id)
    try {
      const result = await api.adminUpdateOrder(order.id, status)
      setOrders((current) => current.map((item) => (item.id === order.id ? result.order : item)))
      if (selected?.id === order.id) setSelected(result.order)
      toast(`Pedido ${order.orderNumber} actualizado a “${status}”.`)
    } catch (err) {
      toast(err instanceof Error ? err.message : 'No pudimos actualizar el estado.', 'error')
    } finally {
      setUpdatingId(null)
    }
  }

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return orders.filter((order) => {
      const matchesStatus = statusFilter === 'todos' || order.status === statusFilter
      const matchesTerm =
        !term ||
        `${order.orderNumber} ${order.customer.name} ${order.customer.phone} ${order.customer.city}`
          .toLowerCase()
          .includes(term)
      return matchesStatus && matchesTerm
    })
  }, [orders, search, statusFilter])

  const counts = useMemo(
    () =>
      orderStatuses.reduce<Record<string, number>>(
        (acc, status) => ({ ...acc, [status]: orders.filter((order) => order.status === status).length }),
        {},
      ),
    [orders],
  )

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <span className="eyebrow">VENTAS</span>
          <h2>Pedidos</h2>
          <p>Revisa cada compra, sus personalizaciones y actualiza el estado de producción.</p>
        </div>
        <span className="admin-count">{orders.length} pedidos historial</span>
      </div>

      <div className="order-status-strip">
        <button type="button" className={statusFilter === 'todos' ? 'is-active' : ''} onClick={() => setStatusFilter('todos')}>
          Todos <span>{orders.length}</span>
        </button>
        {orderStatuses.map((status) => (
          <button
            key={status}
            type="button"
            className={`${statusTone(status)} ${statusFilter === status ? 'is-active' : ''}`}
            onClick={() => setStatusFilter(status)}
          >
            {status} <span>{counts[status] || 0}</span>
          </button>
        ))}
      </div>

      <div className="admin-toolbar">
        <label className="admin-search">
          <Search size={16} />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar por pedido, cliente, teléfono o ciudad…"
            aria-label="Buscar pedidos"
          />
        </label>
        <span className="admin-count">{filtered.length} resultados</span>
      </div>

      {loading ? (
        <Loader label="Cargando pedidos…" />
      ) : error ? (
        <ErrorState text={error} onRetry={load} />
      ) : filtered.length === 0 ? (
        <div className="admin-card admin-empty">
          <ShoppingBag size={22} />
          <p>
            {orders.length === 0
              ? 'Aún no hay pedidos. Cuando alguien compre, aparecerán aquí.'
              : 'No hay pedidos para mostrar con esos filtros.'}
          </p>
        </div>
      ) : (
        <div className="admin-card admin-table-card">
          <div className="admin-table-wrap">
            <table className="admin-table admin-table--orders">
              <thead>
                <tr>
                  <th>Pedido</th>
                  <th>Cliente</th>
                  <th>Entrega</th>
                  <th>Pago</th>
                  <th>Total</th>
                  <th>Estado</th>
                  <th>Fecha</th>
                  <th aria-label="Acciones" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <strong>{order.orderNumber}</strong>
                      <span>{order.items.reduce((sum, item) => sum + item.quantity, 0)} piezas</span>
                    </td>
                    <td>
                      <strong>{order.customer.name}</strong>
                      <span>{order.customer.phone}</span>
                    </td>
                    <td>
                      {order.customer.city}
                      <span>{order.shippingMethod === 'envio' ? 'Domicilio' : 'Recogida'}</span>
                    </td>
                    <td>{paymentLabel(order.paymentMethod)}</td>
                    <td>
                      <strong>{formatCOP(order.total)}</strong>
                    </td>
                    <td>
                      <div className="status-select-wrap">
                        <select
                          value={order.status}
                          onChange={(event) => updateStatus(order, event.target.value as OrderStatus)}
                          disabled={updatingId === order.id}
                          className={`status-select ${statusTone(order.status)}`}
                          aria-label={`Estado del pedido ${order.orderNumber}`}
                        >
                          {orderStatuses.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                        <ChevronDown size={13} />
                      </div>
                    </td>
                    <td>{formatDateTime(order.createdAt)}</td>
                    <td>
                      <button type="button" className="icon-btn icon-btn--sm" onClick={() => setSelected(order)} aria-label="Ver detalle del pedido">
                        <Eye size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Pedido ${selected.orderNumber}` : 'Pedido'}
        className="admin-modal admin-order-modal"
      >
        {selected ? (
          <div className="order-detail">
            <div className="order-detail__top">
              <div>
                <span className={`status-pill ${statusTone(selected.status)}`}>{selected.status}</span>
                <p>{formatDateTime(selected.createdAt)}</p>
              </div>
              <div className="order-detail__status">
                <span>Actualizar estado</span>
                <div className="select-wrap">
                  <select
                    value={selected.status}
                    onChange={(event) => updateStatus(selected, event.target.value as OrderStatus)}
                    disabled={updatingId === selected.id}
                  >
                    {orderStatuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={14} />
                </div>
              </div>
            </div>

            <div className="order-detail__grid">
              <div className="order-detail__block">
                <h3>Cliente</h3>
                <dl>
                  <div>
                    <dt>Nombre</dt>
                    <dd>{selected.customer.name}</dd>
                  </div>
                  <div>
                    <dt>Teléfono</dt>
                    <dd>
                      <a
                        href={`https://wa.me/${phoneDigits(selected.customer.phone)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-link"
                      >
                        <MessageCircle size={13} /> {selected.customer.phone}
                      </a>
                    </dd>
                  </div>
                  {selected.customer.email ? (
                    <div>
                      <dt>Correo</dt>
                      <dd>{selected.customer.email}</dd>
                    </div>
                  ) : null}
                  <div>
                    <dt>Ciudad</dt>
                    <dd>{selected.customer.city}</dd>
                  </div>
                  <div>
                    <dt>{selected.shippingMethod === 'envio' ? 'Dirección' : 'Entrega'}</dt>
                    <dd>{selected.customer.address}</dd>
                  </div>
                  <div>
                    <dt>Pago</dt>
                    <dd>{paymentLabel(selected.paymentMethod)}</dd>
                  </div>
                </dl>
                {selected.customer.notes ? <p className="order-detail__notes">“{selected.customer.notes}”</p> : null}
              </div>

              <div className="order-detail__block">
                <h3>Resumen</h3>
                <div className="summary-row">
                  <span>Subtotal</span>
                  <strong>{formatCOP(selected.subtotal)}</strong>
                </div>
                <div className="summary-row">
                  <span>Envío</span>
                  <strong>{selected.shippingCost === 0 ? 'Gratis' : formatCOP(selected.shippingCost)}</strong>
                </div>
                <div className="summary-total">
                  <span>Total</span>
                  <strong>{formatCOP(selected.total)}</strong>
                </div>
                <div className="order-detail__meta">
                  <Package size={15} /> {selected.items.length} líneas · {selected.items.reduce((sum, item) => sum + item.quantity, 0)} piezas
                </div>
              </div>
            </div>

            <div className="order-detail__items">
              {selected.items.map((item, index) => (
                <article className="order-detail__item" key={`${item.productId}-${index}`}>
                  <div className="order-detail__item-media">
                    {item.personalization ? (
                      <DesignPreview design={item.personalization} />
                    ) : (
                      <img src={item.image} alt={item.name} />
                    )}
                  </div>
                  <div className="order-detail__item-body">
                    <strong>
                      {item.quantity} × {item.name}
                    </strong>
                    <span>
                      Talla {item.size} · {item.color.name}
                    </span>
                    {item.personalization ? (
                      <div className="order-detail__design">
                        <span className="personalized-tag">Diseño personalizado</span>
                        <span>
                          Frente: {item.personalization.sides.front.length} · Espalda:{' '}
                          {item.personalization.sides.back.length}
                        </span>
                      </div>
                    ) : null}
                  </div>
                  <strong>{formatCOP(item.lineTotal)}</strong>
                </article>
              ))}
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
