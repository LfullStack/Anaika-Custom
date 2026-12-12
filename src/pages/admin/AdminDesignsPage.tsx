import { useCallback, useEffect, useMemo, useState } from 'react'
import { Eye, Search, Sparkles } from 'lucide-react'
import type { DesignRecord } from '../../types'
import { api } from '../../lib/api'
import { formatDateTime } from '../../lib/format'
import { statusTone } from '../../lib/status'
import { ErrorState, Loader } from '../../components/ui/Feedback'
import { Modal } from '../../components/ui/Modal'
import { DesignPreview } from '../../components/customizer/DesignPreview'

export function AdminDesignsPage() {
  const [designs, setDesigns] = useState<DesignRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<DesignRecord | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await api.adminDesigns()
      setDesigns(result.designs)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No pudimos cargar los diseños.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return designs
    return designs.filter((design) =>
      `${design.orderNumber} ${design.productName} ${design.customer.name} ${design.customer.phone}`
        .toLowerCase()
        .includes(term),
    )
  }, [designs, search])

  const frontCount = designs.filter((design) => design.personalization.sides.front.length).length
  const backCount = designs.filter((design) => design.personalization.sides.back.length).length

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <span className="eyebrow">PERSONALIZACIONES</span>
          <h2>Diseños</h2>
          <p>Cada personalización creada en el editor, lista para producción.</p>
        </div>
        <span className="admin-count">{designs.length} diseños</span>
      </div>

      <div className="admin-grid-3 admin-grid-3--compact">
        <div className="mini-stat">
          <span>Total</span>
          <strong>{designs.length}</strong>
          <em>personalizaciones registradas</em>
        </div>
        <div className="mini-stat">
          <span>Con frente</span>
          <strong>{frontCount}</strong>
          <em>diseños al frente</em>
        </div>
        <div className="mini-stat">
          <span>Con espalda</span>
          <strong>{backCount}</strong>
          <em>diseños en la espalda</em>
        </div>
      </div>

      <div className="admin-toolbar">
        <label className="admin-search">
          <Search size={16} />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar por pedido, cliente o prenda…"
            aria-label="Buscar diseños"
          />
        </label>
        <span className="admin-count">{filtered.length} resultados</span>
      </div>

      {loading ? (
        <Loader label="Cargando diseños…" />
      ) : error ? (
        <ErrorState text={error} onRetry={load} />
      ) : filtered.length === 0 ? (
        <div className="admin-card admin-empty">
          <Sparkles size={22} />
          <p>Aún no hay diseños. Aparecerán aquí cuando alguien personalice una prenda.</p>
        </div>
      ) : (
        <div className="design-grid">
          {filtered.map((design, index) => {
            const hasFront = design.personalization.sides.front.length > 0
            const hasBack = design.personalization.sides.back.length > 0
            return (
              <article className="design-card" key={`${design.orderId}-${index}`}>
                <div className="design-card__previews">
                  <DesignPreview design={design.personalization} side={hasFront ? 'front' : 'back'} />
                  {hasFront && hasBack ? <DesignPreview design={design.personalization} side="back" /> : null}
                </div>
                <div className="design-card__body">
                  <div className="design-card__top">
                    <div>
                      <span className="eyebrow">{design.orderNumber}</span>
                      <h3>{design.productName}</h3>
                    </div>
                    <span className={`status-pill ${statusTone(design.status)}`}>{design.status}</span>
                  </div>
                  <p>
                    {design.customer.name} · {design.size} · {design.color.name}
                  </p>
                  <div className="design-card__foot">
                    <span>{formatDateTime(design.createdAt)}</span>
                    <button type="button" className="chip" onClick={() => setSelected(design)}>
                      <Eye size={13} /> Ver detalle
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Diseño · ${selected.orderNumber}` : 'Diseño'}
        className="admin-modal admin-design-modal"
      >
        {selected ? (
          <div className="design-detail">
            <div className="design-detail__meta">
              <div>
                <span>Prenda</span>
                <strong>{selected.productName}</strong>
              </div>
              <div>
                <span>Cliente</span>
                <strong>{selected.customer.name}</strong>
              </div>
              <div>
                <span>Talla / color</span>
                <strong>
                  {selected.size} · {selected.color.name}
                </strong>
              </div>
              <div>
                <span>Pedido</span>
                <strong className={`status-pill ${statusTone(selected.status)}`}>{selected.status}</strong>
              </div>
            </div>
            <div className="design-detail__previews">
              {selected.personalization.sides.front.length ? (
                <DesignPreview design={selected.personalization} side="front" showFrame />
              ) : null}
              {selected.personalization.sides.back.length ? (
                <DesignPreview design={selected.personalization} side="back" showFrame />
              ) : null}
            </div>
            <div className="design-detail__legend">
              <span>
                <strong>Frente:</strong> {selected.personalization.sides.front.length} elementos
              </span>
              <span>
                <strong>Espalda:</strong> {selected.personalization.sides.back.length} elementos
              </span>
              <span>
                <strong>Color:</strong> {selected.personalization.colorName}
              </span>
            </div>
            {selected.personalization.notes ? (
              <p className="design-detail__notes">“{selected.personalization.notes}”</p>
            ) : null}
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
