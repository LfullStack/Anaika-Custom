import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Boxes,
  CheckCircle2,
  MessageSquare,
  Package,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react'
import type { AdminStats, Product } from '../../types'
import { api } from '../../lib/api'
import { formatCOP, formatDateTime } from '../../lib/format'
import { statusTone } from '../../lib/status'
import { ErrorState, Loader } from '../../components/ui/Feedback'

export function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [statsResult, productsResult] = await Promise.all([api.adminStats(), api.adminProducts()])
      setStats(statsResult.stats)
      setProducts(productsResult.products)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No pudimos cargar el resumen.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  if (loading) return <Loader label="Cargando el resumen de la tienda…" />
  if (error || !stats) return <ErrorState text={error || 'Sin datos disponibles.'} onRetry={load} />

  const lowStock = products.filter((product) => product.stock > 0 && product.stock <= 7)
  const outOfStock = products.filter((product) => product.stock === 0)

  const cards = [
    {
      label: 'Pedidos totales',
      value: String(stats.orders),
      hint: `${stats.pending} por gestionar`,
      icon: ShoppingBag,
      to: '/admin/pedidos',
    },
    {
      label: 'Ingresos',
      value: formatCOP(stats.revenue),
      hint: 'Pedidos no cancelados',
      icon: TrendingUp,
      to: '/admin/pedidos',
    },
    {
      label: 'Diseños personalizados',
      value: String(stats.designs),
      hint: 'Piezas con personalización',
      icon: Sparkles,
      to: '/admin/disenos',
    },
    {
      label: 'Suscriptoras',
      value: String(stats.subscribers),
      hint: 'Lista de correo',
      icon: Users,
      to: '/admin/mensajes',
    },
  ]

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <span className="eyebrow">RESUMEN GENERAL</span>
          <h2>Todo lo que pasa en ANAIKA.</h2>
          <p>Pedidos, inventario y mensajes de la tienda en tiempo real.</p>
        </div>
        <Link to="/admin/productos" className="btn btn--primary btn--small">
          <Package size={15} /> Gestionar productos
        </Link>
      </div>

      <div className="stat-grid">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <Link className="stat-card" to={card.to} key={card.label}>
              <div className="stat-card__top">
                <span className="stat-card__icon">
                  <Icon size={18} />
                </span>
                <ArrowUpRight size={15} className="stat-card__arrow" />
              </div>
              <strong>{card.value}</strong>
              <span className="stat-card__label">{card.label}</span>
              <span className="stat-card__hint">{card.hint}</span>
            </Link>
          )
        })}
      </div>

      <div className="admin-grid-2">
        <section className="admin-card">
          <div className="admin-card__head">
            <div>
              <h3>Pedidos recientes</h3>
              <p>Los últimos movimientos de la tienda.</p>
            </div>
            <Link to="/admin/pedidos" className="text-link">
              Ver todos <ArrowRight size={14} />
            </Link>
          </div>
          {stats.recentOrders.length ? (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Pedido</th>
                    <th>Cliente</th>
                    <th>Total</th>
                    <th>Estado</th>
                    <th>Fecha</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <strong>{order.orderNumber}</strong>
                        <span>{order.items.reduce((sum, item) => sum + item.quantity, 0)} piezas</span>
                      </td>
                      <td>
                        {order.customer.name}
                        <span>{order.customer.city}</span>
                      </td>
                      <td>{formatCOP(order.total)}</td>
                      <td>
                        <span className={`status-pill ${statusTone(order.status)}`}>{order.status}</span>
                      </td>
                      <td>{formatDateTime(order.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="admin-empty">
              <ShoppingBag size={22} />
              <p>Aún no hay pedidos. Cuando alguien compre, aparecerán aquí.</p>
              <Link to="/tienda" className="text-link" target="_blank" rel="noreferrer">
                Ver la tienda
              </Link>
            </div>
          )}
        </section>

        <section className="admin-card">
          <div className="admin-card__head">
            <div>
              <h3>Inventario bajo</h3>
              <p>Prendas con 7 unidades o menos.</p>
            </div>
            <Link to="/admin/inventario" className="text-link">
              Inventario <ArrowRight size={14} />
            </Link>
          </div>
          {lowStock.length || outOfStock.length ? (
            <ul className="stock-list">
              {[...outOfStock, ...lowStock].slice(0, 6).map((product) => (
                <li key={product.id}>
                  <img src={product.images[0]} alt="" />
                  <div>
                    <strong>{product.name}</strong>
                    <span>{product.category}</span>
                  </div>
                  <span className={`stock-pill ${product.stock === 0 ? 'is-out' : 'is-low'}`}>
                    {product.stock === 0 ? 'Agotado' : `${product.stock} uds.`}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="admin-empty admin-empty--positive">
              <CheckCircle2 size={22} />
              <p>Todo el inventario está en buen nivel.</p>
            </div>
          )}
          <div className="admin-card__foot">
            <Link to="/admin/inventario" className="btn btn--outline btn--small btn--full">
              <Boxes size={15} /> Revisar inventario
            </Link>
          </div>
        </section>
      </div>

      <div className="admin-grid-3">
        <Link to="/admin/pedidos" className="quick-action">
          <span>
            <ShoppingBag size={18} />
          </span>
          <div>
            <strong>Gestionar pedidos</strong>
            <em>{stats.pending} pendientes de actualización</em>
          </div>
          <ArrowRight size={16} />
        </Link>
        <Link to="/admin/disenos" className="quick-action">
          <span>
            <Sparkles size={18} />
          </span>
          <div>
            <strong>Revisar diseños</strong>
            <em>{stats.designs} personalizaciones registradas</em>
          </div>
          <ArrowRight size={16} />
        </Link>
        <Link to="/admin/mensajes" className="quick-action">
          <span>
            <MessageSquare size={18} />
          </span>
          <div>
            <strong>Leer mensajes</strong>
            <em>{stats.messages} mensajes de contacto</em>
          </div>
          <ArrowRight size={16} />
        </Link>
      </div>

      <div className="admin-meta-strip">
        <span>
          Productos activos: <strong>{stats.activeProducts}</strong> de {stats.products}
        </span>
        <span>
          Sin stock: <strong>{stats.outOfStock}</strong>
        </span>
        <span>
          Stock bajo: <strong>{stats.lowStock}</strong>
        </span>
        <span>
          Pasarela: <strong>WhatsApp</strong>
        </span>
      </div>
    </div>
  )
}
