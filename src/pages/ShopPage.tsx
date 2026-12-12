import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react'
import type { Product } from '../types'
import { api } from '../lib/api'
import { Seo } from '../components/ui/Seo'
import { Breadcrumbs } from '../components/ui/Breadcrumbs'
import { ErrorState } from '../components/ui/Feedback'
import { ProductCard, ProductGridSkeleton } from '../components/product/ProductCard'
import { useSettings } from '../context/SettingsContext'

const sortOptions = [
  { value: 'featured', label: 'Selección ANAIKA' },
  { value: 'new', label: 'Novedades' },
  { value: 'price-asc', label: 'Precio: menor a mayor' },
  { value: 'price-desc', label: 'Precio: mayor a menor' },
]

const priceRanges = [
  { value: 'all', label: 'Todos los precios' },
  { value: 'under-200', label: 'Menos de $200.000' },
  { value: '200-220', label: '$200.000 – $220.000' },
  { value: 'over-220', label: 'Más de $220.000' },
]

export function ShopPage() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') || ''
  const category = params.get('category') || 'Todos'
  const sort = params.get('sort') || 'featured'
  const price = params.get('price') || 'all'
  const availableOnly = params.get('available') === 'true'

  const { settings } = useSettings()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState(q)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await api.getProducts()
      setProducts(result.products)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No pudimos cargar la colección.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    setSearch(q)
  }, [q])

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params)
    if (!value || value === 'all' || value === 'Todos' || (key === 'available' && value !== 'true')) {
      next.delete(key)
    } else {
      next.set(key, value)
    }
    setParams(next, { replace: true })
  }

  const categories = useMemo(
    () => ['Todos', ...Array.from(new Set(products.map((product) => product.category)))],
    [products],
  )

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase()
    let list = products.filter((product) => product.active)
    if (term) {
      list = list.filter((product) =>
        `${product.name} ${product.category} ${product.shortDescription}`.toLowerCase().includes(term),
      )
    }
    if (category !== 'Todos') {
      list = list.filter((product) => product.category === category)
    }
    if (price === 'under-200') list = list.filter((product) => product.price < 200000)
    if (price === '200-220') list = list.filter((product) => product.price >= 200000 && product.price <= 220000)
    if (price === 'over-220') list = list.filter((product) => product.price > 220000)
    if (availableOnly) list = list.filter((product) => product.stock > 0)

    if (sort === 'price-asc') list = [...list].sort((a, b) => a.price - b.price)
    else if (sort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price)
    else if (sort === 'new') list = [...list].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
    else
      list = [...list].sort(
        (a, b) => Number(b.featured) - Number(a.featured) || Number(b.bestseller) - Number(a.bestseller),
      )
    return list
  }, [products, q, category, price, availableOnly, sort])

  const activeFilters = [
    category !== 'Todos' ? { key: 'category', label: category, value: category } : null,
    price !== 'all' ? { key: 'price', label: priceRanges.find((item) => item.value === price)?.label || price, value: price } : null,
    availableOnly ? { key: 'available', label: 'Disponible', value: 'true' } : null,
    q ? { key: 'q', label: `“${q}”`, value: q } : null,
  ].filter(Boolean) as Array<{ key: string; label: string; value: string }>

  return (
    <div className="page shop-page">
      <Seo
        title="Tienda"
        description="Explora suéteres, hoodies y ediciones limitadas ANAIKA. Prendas listas para personalizar con tu historia."
      />
      <div className="container">
        <Breadcrumbs items={[{ label: 'Inicio', to: '/' }, { label: 'Tienda' }]} />
        <header className="page-head shop-head">
          <div>
            <span className="eyebrow">LA COLECCIÓN</span>
            <h1>
              Prendas para <em>hacer tuyas.</em>
            </h1>
          </div>
          <p>
            Ocho bases, infinitas versiones. Elige tu favorita y personalízala con imágenes, frases o lo que
            quieras decir.
          </p>
        </header>

        <div className="category-strip" role="tablist" aria-label="Categorías">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={category === item}
              className={category === item ? 'is-active' : ''}
              onClick={() => updateParam('category', item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="shop-toolbar">
          <label className="shop-search">
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                updateParam('q', event.target.value || null)
              }}
              placeholder="Buscar prendas…"
              aria-label="Buscar prendas"
            />
            {search ? (
              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  updateParam('q', null)
                }}
                aria-label="Limpiar búsqueda"
              >
                <X size={15} />
              </button>
            ) : null}
          </label>

          <div className="shop-toolbar__right">
            <button
              type="button"
              className="chip chip--filters"
              onClick={() => setFiltersOpen((value) => !value)}
              aria-expanded={filtersOpen}
            >
              <SlidersHorizontal size={15} /> Filtros
              {activeFilters.length ? <span>{activeFilters.length}</span> : null}
            </button>
            <label className="select-wrap select-wrap--sort">
              <span className="sr-only">Ordenar por</span>
              <select value={sort} onChange={(event) => updateParam('sort', event.target.value)}>
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} aria-hidden="true" />
            </label>
          </div>
        </div>

        <div className={`shop-filters ${filtersOpen ? 'is-open' : ''}`}>
          <div className="filter-group">
            <span className="filter-label">Precio</span>
            <div className="filter-options">
              {priceRanges.map((range) => (
                <button
                  key={range.value}
                  type="button"
                  className={price === range.value ? 'is-active' : ''}
                  onClick={() => updateParam('price', range.value)}
                >
                  {range.label}
                </button>
              ))}
            </div>
          </div>
          <div className="filter-group">
            <span className="filter-label">Disponibilidad</span>
            <label className="checkbox">
              <input
                type="checkbox"
                checked={availableOnly}
                onChange={(event) => updateParam('available', event.target.checked ? 'true' : null)}
              />
              <span>Solo disponibles</span>
            </label>
          </div>
          <div className="filter-group filter-group--end">
            <span className="filter-label">Categoría</span>
            <div className="filter-options">
              {categories.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={category === item ? 'is-active' : ''}
                  onClick={() => updateParam('category', item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="results-row">
          <p>
            {loading ? 'Cargando prendas…' : `${filtered.length} ${filtered.length === 1 ? 'prenda' : 'prendas'}`}
          </p>
          {activeFilters.length ? (
            <div className="active-filters">
              {activeFilters.map((filter) => (
                <button
                  key={filter.key}
                  type="button"
                  onClick={() => {
                    if (filter.key === 'q') setSearch('')
                    updateParam(filter.key, null)
                  }}
                >
                  {filter.label} <X size={12} />
                </button>
              ))}
              <button
                type="button"
                className="clear-filters"
                onClick={() => {
                  setSearch('')
                  setParams(new URLSearchParams(), { replace: true })
                }}
              >
                Limpiar todo
              </button>
            </div>
          ) : null}
        </div>

        {loading ? (
          <ProductGridSkeleton count={8} />
        ) : error ? (
          <ErrorState text={error} onRetry={load} />
        ) : filtered.length ? (
          <div className="product-grid product-grid--shop">
            {filtered.map((product, index) => (
              <ProductCard product={product} index={index} key={product.id} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="eyebrow">SIN RESULTADOS</span>
            <h2>No encontramos prendas con esos filtros.</h2>
            <p>Prueba con otra búsqueda o vuelve a ver toda la colección.</p>
            <button
              type="button"
              className="btn btn--outline"
              onClick={() => {
                setSearch('')
                setParams(new URLSearchParams(), { replace: true })
              }}
            >
              Ver toda la colección
            </button>
          </div>
        )}

        <div className="shop-note">
          <p>
            <strong>¿No encuentras lo que buscas?</strong> Podemos personalizar cualquiera de nuestras prendas
            base contigo. Escríbenos y lo hacemos juntos.
          </p>
          <a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noreferrer" className="text-link">
            Hablar con ANAIKA
          </a>
        </div>
      </div>
    </div>
  )
}
