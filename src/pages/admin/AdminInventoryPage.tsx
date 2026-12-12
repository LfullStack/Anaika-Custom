import { useCallback, useEffect, useMemo, useState } from 'react'
import { Boxes, Check, ChevronDown, LoaderCircle, Minus, Plus, Search } from 'lucide-react'
import type { Product } from '../../types'
import { api } from '../../lib/api'
import { formatCOP } from '../../lib/format'
import { useToast } from '../../context/ToastContext'
import { ErrorState, Loader } from '../../components/ui/Feedback'

type StockFilter = 'todos' | 'bajo' | 'agotado'

export function AdminInventoryPage() {
  const { toast } = useToast()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<StockFilter>('todos')
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [savingId, setSavingId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await api.adminProducts()
      setProducts(result.products)
      setDrafts(Object.fromEntries(result.products.map((product) => [product.id, String(product.stock)])))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No pudimos cargar el inventario.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return products.filter((product) => {
      const matchesTerm = !term || `${product.name} ${product.category}`.toLowerCase().includes(term)
      const matchesFilter =
        filter === 'todos' || (filter === 'bajo' && product.stock > 0 && product.stock <= 7) || (filter === 'agotado' && product.stock === 0)
      return matchesTerm && matchesFilter
    })
  }, [products, search, filter])

  const totals = useMemo(() => {
    const units = products.reduce((sum, product) => sum + product.stock, 0)
    const value = products.reduce((sum, product) => sum + product.stock * product.price, 0)
    return {
      units,
      value,
      low: products.filter((product) => product.stock > 0 && product.stock <= 7).length,
      out: products.filter((product) => product.stock === 0).length,
    }
  }, [products])

  const setDraft = (product: Product, value: string) => {
    setDrafts((current) => ({ ...current, [product.id]: value }))
  }

  const saveStock = async (product: Product) => {
    const raw = drafts[product.id]
    const value = Math.max(0, Math.round(Number(raw)))
    if (!Number.isFinite(value)) {
      toast('Ingresa un stock válido.', 'error')
      return
    }
    setSavingId(product.id)
    try {
      const result = await api.adminUpdateProduct(product.id, { ...product, stock: value })
      setProducts((current) => current.map((item) => (item.id === product.id ? result.product : item)))
      setDrafts((current) => ({ ...current, [product.id]: String(result.product.stock) }))
      toast(`Stock de ${product.name} actualizado a ${result.product.stock}.`)
    } catch (err) {
      toast(err instanceof Error ? err.message : 'No pudimos actualizar el stock.', 'error')
    } finally {
      setSavingId(null)
    }
  }

  const nudge = (product: Product, delta: number) => {
    const current = Math.max(0, Math.round(Number(drafts[product.id] ?? product.stock)))
    setDraft(product, String(Math.max(0, current + delta)))
  }

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <span className="eyebrow">CONTROL DE STOCK</span>
          <h2>Inventario</h2>
          <p>Ajusta las unidades disponibles de cada prenda.</p>
        </div>
        <span className="admin-count">Valor: {formatCOP(totals.value)}</span>
      </div>

      <div className="admin-grid-4">
        <div className="mini-stat">
          <span>Unidades</span>
          <strong>{totals.units}</strong>
          <em>en inventario total</em>
        </div>
        <div className="mini-stat">
          <span>Productos</span>
          <strong>{products.length}</strong>
          <em>referencias activas e inactivas</em>
        </div>
        <div className="mini-stat mini-stat--warn">
          <span>Stock bajo</span>
          <strong>{totals.low}</strong>
          <em>con 7 unidades o menos</em>
        </div>
        <div className="mini-stat mini-stat--danger">
          <span>Agotados</span>
          <strong>{totals.out}</strong>
          <em>sin unidades disponibles</em>
        </div>
      </div>

      <div className="admin-toolbar">
        <label className="admin-search">
          <Search size={16} />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar prenda…"
            aria-label="Buscar prenda en inventario"
          />
        </label>
        <div className="admin-toolbar__right">
          <label className="select-wrap">
            <span className="sr-only">Filtrar inventario</span>
            <select value={filter} onChange={(event) => setFilter(event.target.value as StockFilter)}>
              <option value="todos">Todo el stock</option>
              <option value="bajo">Stock bajo</option>
              <option value="agotado">Agotados</option>
            </select>
            <ChevronDown size={15} />
          </label>
          <span className="admin-count">{filtered.length} prendas</span>
        </div>
      </div>

      {loading ? (
        <Loader label="Cargando inventario…" />
      ) : error ? (
        <ErrorState text={error} onRetry={load} />
      ) : filtered.length === 0 ? (
        <div className="admin-card admin-empty">
          <Boxes size={22} />
          <p>No hay prendas con esos filtros.</p>
        </div>
      ) : (
        <div className="admin-card admin-table-card">
          <div className="admin-table-wrap">
            <table className="admin-table admin-table--inventory">
              <thead>
                <tr>
                  <th>Prenda</th>
                  <th>Precio</th>
                  <th>Stock actual</th>
                  <th>Ajustar</th>
                  <th>Estado</th>
                  <th aria-label="Acciones" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((product) => {
                  const draft = drafts[product.id] ?? String(product.stock)
                  const changed = Number(draft) !== product.stock
                  return (
                    <tr key={product.id}>
                      <td>
                        <div className="admin-product-cell">
                          <img src={product.images[0]} alt="" />
                          <div>
                            <strong>{product.name}</strong>
                            <span>{product.category}</span>
                          </div>
                        </div>
                      </td>
                      <td>{formatCOP(product.price)}</td>
                      <td>
                        <strong>{product.stock}</strong> uds.
                      </td>
                      <td>
                        <div className="stock-editor">
                          <button type="button" onClick={() => nudge(product, -1)} aria-label="Restar una unidad">
                            <Minus size={13} />
                          </button>
                          <input
                            type="number"
                            min={0}
                            value={draft}
                            onChange={(event) => setDraft(product, event.target.value)}
                            aria-label={`Stock de ${product.name}`}
                          />
                          <button type="button" onClick={() => nudge(product, 1)} aria-label="Sumar una unidad">
                            <Plus size={13} />
                          </button>
                        </div>
                      </td>
                      <td>
                        <span
                          className={`stock-pill ${
                            product.stock === 0 ? 'is-out' : product.stock <= 7 ? 'is-low' : 'is-ok'
                          }`}
                        >
                          {product.stock === 0 ? 'Agotado' : product.stock <= 7 ? 'Stock bajo' : 'Disponible'}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className={`btn btn--small ${changed ? 'btn--primary' : 'btn--ghost'}`}
                          onClick={() => saveStock(product)}
                          disabled={!changed || savingId === product.id}
                        >
                          {savingId === product.id ? (
                            <LoaderCircle size={14} className="spin" />
                          ) : (
                            <Check size={14} />
                          )}
                          {changed ? 'Guardar' : 'Guardado'}
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
