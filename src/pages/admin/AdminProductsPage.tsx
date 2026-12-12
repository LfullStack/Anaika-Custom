import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  ImagePlus,
  LoaderCircle,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import type { GarmentType, Product, ProductColor } from '../../types'
import { api } from '../../lib/api'
import { formatCOP } from '../../lib/format'
import { slugify } from '../../lib/format'
import { useToast } from '../../context/ToastContext'
import { ErrorState, Loader } from '../../components/ui/Feedback'
import { Modal } from '../../components/ui/Modal'

const standardSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
const categories = ['Suéteres', 'Hoodies', 'Edición limitada']
const defaultPrintAreas = {
  front: { x: 29, y: 27, width: 42, height: 38 },
  back: { x: 27, y: 24, width: 46, height: 44 },
}

interface ProductFormState {
  name: string
  slug: string
  category: string
  price: string
  compareAtPrice: string
  shortDescription: string
  description: string
  story: string
  composition: string
  care: string
  fit: string
  garmentType: GarmentType
  images: string[]
  colors: ProductColor[]
  sizes: string[]
  badge: string
  featured: boolean
  isNew: boolean
  bestseller: boolean
  stock: string
  active: boolean
  personalizable: boolean
  printAreas: {
    front: { x: number; y: number; width: number; height: number }
    back: { x: number; y: number; width: number; height: number }
  }
}

function emptyForm(): ProductFormState {
  return {
    name: '',
    slug: '',
    category: 'Suéteres',
    price: '',
    compareAtPrice: '',
    shortDescription: '',
    description: '',
    story: '',
    composition: '',
    care: '',
    fit: '',
    garmentType: 'crewneck',
    images: [],
    colors: [{ name: 'Marfil', hex: '#e9dfce' }],
    sizes: ['S', 'M', 'L'],
    badge: '',
    featured: false,
    isNew: true,
    bestseller: false,
    stock: '0',
    active: true,
    personalizable: true,
    printAreas: defaultPrintAreas,
  }
}

function formFromProduct(product: Product): ProductFormState {
  return {
    name: product.name,
    slug: product.slug,
    category: product.category,
    price: String(product.price),
    compareAtPrice: product.compareAtPrice ? String(product.compareAtPrice) : '',
    shortDescription: product.shortDescription,
    description: product.description,
    story: product.story,
    composition: product.composition,
    care: product.care,
    fit: product.fit,
    garmentType: product.garmentType,
    images: product.images,
    colors: product.colors,
    sizes: product.sizes,
    badge: product.badge || '',
    featured: product.featured,
    isNew: product.isNew,
    bestseller: product.bestseller,
    stock: String(product.stock),
    active: product.active,
    personalizable: product.personalizable,
    printAreas: product.printAreas || defaultPrintAreas,
  }
}

export function AdminProductsPage() {
  const { toast } = useToast()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('Todas')
  const [editing, setEditing] = useState<Product | null>(null)
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState<ProductFormState>(emptyForm)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const modalOpen = creating || Boolean(editing)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await api.adminProducts()
      setProducts(result.products)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No pudimos cargar los productos.')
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
      const matchesTerm = !term || `${product.name} ${product.slug} ${product.category}`.toLowerCase().includes(term)
      const matchesCategory = categoryFilter === 'Todas' || product.category === categoryFilter
      return matchesTerm && matchesCategory
    })
  }, [products, search, categoryFilter])

  const openCreate = () => {
    setForm(emptyForm())
    setEditing(null)
    setCreating(true)
    setFormError('')
  }

  const openEdit = (product: Product) => {
    setForm(formFromProduct(product))
    setEditing(product)
    setCreating(false)
    setFormError('')
  }

  const closeModal = () => {
    if (saving) return
    setCreating(false)
    setEditing(null)
    setFormError('')
  }

  const update = (patch: Partial<ProductFormState>) => setForm((current) => ({ ...current, ...patch }))

  const uploadImage = async (file: File) => {
    setUploading(true)
    try {
      const result = await api.uploadImage(file)
      setForm((current) => ({ ...current, images: [...current.images, result.url] }))
      toast('Imagen subida.')
    } catch (err) {
      toast(err instanceof Error ? err.message : 'No pudimos subir la imagen.', 'error')
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setFormError('')
    const name = form.name.trim()
    const slug = (form.slug.trim() || slugify(name)).trim()
    const price = Number(form.price)
    if (name.length < 2) return setFormError('Escribe un nombre de producto.')
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return setFormError('El slug solo admite minúsculas, números y guiones.')
    if (!Number.isFinite(price) || price < 1000) return setFormError('El precio debe ser de al menos $1.000.')
    if (!form.images.length) return setFormError('Agrega al menos una imagen.')
    if (!form.colors.length || form.colors.some((color) => !color.name.trim() || !color.hex.trim())) {
      return setFormError('Completa los colores disponibles.')
    }
    if (!form.sizes.length) return setFormError('Selecciona al menos una talla.')

    setSaving(true)
    try {
      const payload = {
        ...form,
        name,
        slug,
        price,
        compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : null,
        stock: Number(form.stock) || 0,
        badge: form.badge.trim() || null,
      }
      if (editing) {
        await api.adminUpdateProduct(editing.id, payload)
        toast('Producto actualizado.')
      } else {
        await api.adminCreateProduct(payload)
        toast('Producto creado.')
      }
      await load()
      setCreating(false)
      setEditing(null)
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'No pudimos guardar el producto.')
    } finally {
      setSaving(false)
    }
  }

  const toggleActive = async (product: Product) => {
    try {
      await api.adminUpdateProduct(product.id, { ...product, active: !product.active })
      setProducts((current) =>
        current.map((item) => (item.id === product.id ? { ...item, active: !product.active } : item)),
      )
      toast(product.active ? 'Producto oculto en la tienda.' : 'Producto visible en la tienda.')
    } catch (err) {
      toast(err instanceof Error ? err.message : 'No pudimos actualizar el producto.', 'error')
    }
  }

  const remove = async (product: Product) => {
    if (!window.confirm(`¿Eliminar definitivamente "${product.name}"? Esta acción no se puede deshacer.`)) return
    setDeletingId(product.id)
    try {
      await api.adminDeleteProduct(product.id)
      setProducts((current) => current.filter((item) => item.id !== product.id))
      toast('Producto eliminado.')
    } catch (err) {
      toast(err instanceof Error ? err.message : 'No pudimos eliminar el producto.', 'error')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <span className="eyebrow">CATÁLOGO</span>
          <h2>Productos</h2>
          <p>Crea, edita y controla la visibilidad de cada prenda. El catálogo inicial es demostrativo: reemplaza fotos, nombres y precios antes de publicar.</p>
        </div>
        <button type="button" className="btn btn--primary btn--small" onClick={openCreate}>
          <Plus size={15} /> Nuevo producto
        </button>
      </div>

      <div className="admin-toolbar">
        <label className="admin-search">
          <Search size={16} />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar producto…"
            aria-label="Buscar producto"
          />
        </label>
        <div className="admin-toolbar__right">
          <label className="select-wrap">
            <span className="sr-only">Filtrar por categoría</span>
            <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
              <option value="Todas">Todas las categorías</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <ChevronDown size={15} />
          </label>
          <span className="admin-count">{filtered.length} productos</span>
        </div>
      </div>

      {loading ? (
        <Loader label="Cargando productos…" />
      ) : error ? (
        <ErrorState text={error} onRetry={load} />
      ) : filtered.length === 0 ? (
        <div className="admin-card admin-empty">
          <p>No hay productos con esos filtros.</p>
          <button type="button" className="btn btn--outline btn--small" onClick={openCreate}>
            Crear producto
          </button>
        </div>
      ) : (
        <div className="admin-card admin-table-card">
          <div className="admin-table-wrap">
            <table className="admin-table admin-table--products">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Categoría</th>
                  <th>Precio</th>
                  <th>Stock</th>
                  <th>Etiquetas</th>
                  <th>Estado</th>
                  <th aria-label="Acciones" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="admin-product-cell">
                        <img src={product.images[0]} alt="" />
                        <div>
                          <strong>{product.name}</strong>
                          <span>/{product.slug}</span>
                        </div>
                      </div>
                    </td>
                    <td>{product.category}</td>
                    <td>
                      <strong>{formatCOP(product.price)}</strong>
                      {product.compareAtPrice ? (
                        <span className="admin-strike">{formatCOP(product.compareAtPrice)}</span>
                      ) : null}
                    </td>
                    <td>
                      <span className={`stock-pill ${product.stock === 0 ? 'is-out' : product.stock <= 7 ? 'is-low' : 'is-ok'}`}>
                        {product.stock === 0 ? 'Agotado' : `${product.stock} uds.`}
                      </span>
                    </td>
                    <td>
                      <div className="admin-tags">
                        {product.featured ? <span className="mini-tag">Destacado</span> : null}
                        {product.isNew ? <span className="mini-tag">Nuevo</span> : null}
                        {product.bestseller ? <span className="mini-tag">Top</span> : null}
                        {!product.personalizable ? <span className="mini-tag mini-tag--muted">Sin editor</span> : null}
                      </div>
                    </td>
                    <td>
                      <button
                        type="button"
                        className={`visibility-btn ${product.active ? 'is-active' : ''}`}
                        onClick={() => toggleActive(product)}
                        title={product.active ? 'Ocultar de la tienda' : 'Mostrar en la tienda'}
                      >
                        {product.active ? <Eye size={14} /> : <EyeOff size={14} />}
                        {product.active ? 'Visible' : 'Oculto'}
                      </button>
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <button type="button" className="icon-btn icon-btn--sm" onClick={() => openEdit(product)} aria-label={`Editar ${product.name}`}>
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn icon-btn--sm icon-btn--danger"
                          onClick={() => remove(product)}
                          disabled={deletingId === product.id}
                          aria-label={`Eliminar ${product.name}`}
                        >
                          {deletingId === product.id ? <LoaderCircle size={15} className="spin" /> : <Trash2 size={15} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editing ? `Editar ${editing.name}` : 'Nuevo producto'}
        className="admin-modal"
      >
        <form className="admin-form" onSubmit={submit}>
          <div className="admin-form__grid">
            <label className="field">
              <span>Nombre *</span>
              <input
                value={form.name}
                onChange={(event) => {
                  const value = event.target.value
                  update({
                    name: value,
                    slug: editing ? form.slug : slugify(value),
                  })
                }}
                placeholder="Suéter Aura"
                required
              />
            </label>
            <label className="field">
              <span>Slug *</span>
              <input value={form.slug} onChange={(event) => update({ slug: slugify(event.target.value) })} placeholder="sueter-aura" required />
            </label>
            <label className="field">
              <span>Categoría *</span>
              <div className="select-wrap">
                <select value={form.category} onChange={(event) => update({ category: event.target.value })}>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                <ChevronDown size={15} />
              </div>
            </label>
            <label className="field">
              <span>Tipo de prenda *</span>
              <div className="select-wrap">
                <select
                  value={form.garmentType}
                  onChange={(event) => update({ garmentType: event.target.value as GarmentType })}
                >
                  <option value="crewneck">Crewneck / suéter</option>
                  <option value="hoodie">Hoodie</option>
                </select>
                <ChevronDown size={15} />
              </div>
            </label>
            <label className="field">
              <span>Precio COP *</span>
              <input type="number" min={1000} step={100} value={form.price} onChange={(event) => update({ price: event.target.value })} required />
            </label>
            <label className="field">
              <span>Precio anterior (opcional)</span>
              <input type="number" min={0} step={100} value={form.compareAtPrice} onChange={(event) => update({ compareAtPrice: event.target.value })} />
            </label>
            <label className="field">
              <span>Stock *</span>
              <input type="number" min={0} step={1} value={form.stock} onChange={(event) => update({ stock: event.target.value })} />
            </label>
            <label className="field">
              <span>Etiqueta (opcional)</span>
              <input value={form.badge} onChange={(event) => update({ badge: event.target.value })} placeholder="Nuevo, Edición limitada…" />
            </label>
          </div>

          <label className="field">
            <span>Descripción corta *</span>
            <input
              value={form.shortDescription}
              onChange={(event) => update({ shortDescription: event.target.value })}
              placeholder="Una línea que resuma la prenda."
              maxLength={180}
            />
          </label>
          <label className="field">
            <span>Descripción completa</span>
            <textarea value={form.description} onChange={(event) => update({ description: event.target.value })} rows={3} />
          </label>
          <label className="field">
            <span>Historia / inspiración</span>
            <textarea value={form.story} onChange={(event) => update({ story: event.target.value })} rows={2} />
          </label>

          <div className="admin-form__grid">
            <label className="field">
              <span>Composición</span>
              <input value={form.composition} onChange={(event) => update({ composition: event.target.value })} />
            </label>
            <label className="field">
              <span>Calce</span>
              <input value={form.fit} onChange={(event) => update({ fit: event.target.value })} />
            </label>
          </div>
          <label className="field">
            <span>Cuidados</span>
            <textarea value={form.care} onChange={(event) => update({ care: event.target.value })} rows={2} />
          </label>

          <div className="admin-fieldset">
            <div className="admin-fieldset__head">
              <span>Imágenes *</span>
              <button type="button" className="chip" onClick={() => fileRef.current?.click()} disabled={uploading}>
                {uploading ? <LoaderCircle size={14} className="spin" /> : <ImagePlus size={14} />} Subir
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                hidden
                onChange={(event) => {
                  const file = event.target.files?.[0]
                  if (file) void uploadImage(file)
                }}
              />
            </div>
            <div className="admin-images">
              {form.images.map((image, index) => (
                <div className="admin-image-chip" key={`${image}-${index}`}>
                  <img src={image} alt="" />
                  <button
                    type="button"
                    onClick={() => update({ images: form.images.filter((_, i) => i !== index) })}
                    aria-label="Quitar imagen"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
              {!form.images.length ? <span className="admin-hint">Sube o pega una URL de imagen.</span> : null}
            </div>
            <label className="field">
              <span>URLs (una por línea)</span>
              <textarea
                value={form.images.join('\n')}
                onChange={(event) =>
                  update({ images: event.target.value.split('\n').map((line) => line.trim()).filter(Boolean) })
                }
                rows={2}
                placeholder="/images/products/aura.jpg"
              />
            </label>
          </div>

          <div className="admin-fieldset">
            <div className="admin-fieldset__head">
              <span>Colores *</span>
              <button
                type="button"
                className="chip"
                onClick={() => update({ colors: [...form.colors, { name: 'Nuevo color', hex: '#cccccc' }] })}
              >
                <Plus size={13} /> Añadir
              </button>
            </div>
            <div className="admin-colors">
              {form.colors.map((color, index) => (
                <div className="admin-color-row" key={index}>
                  <input
                    type="color"
                    value={color.hex}
                    onChange={(event) =>
                      update({
                        colors: form.colors.map((item, i) => (i === index ? { ...item, hex: event.target.value } : item)),
                      })
                    }
                    aria-label={`Color ${index + 1}`}
                  />
                  <input
                    value={color.name}
                    onChange={(event) =>
                      update({
                        colors: form.colors.map((item, i) => (i === index ? { ...item, name: event.target.value } : item)),
                      })
                    }
                    placeholder="Nombre del color"
                  />
                  <input
                    value={color.hex}
                    onChange={(event) =>
                      update({
                        colors: form.colors.map((item, i) => (i === index ? { ...item, hex: event.target.value } : item)),
                      })
                    }
                    className="admin-color-hex"
                    aria-label="Código hexadecimal"
                  />
                  <button
                    type="button"
                    className="icon-btn icon-btn--sm"
                    onClick={() => update({ colors: form.colors.filter((_, i) => i !== index) })}
                    aria-label="Quitar color"
                    disabled={form.colors.length === 1}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="admin-fieldset">
            <span>Tallas *</span>
            <div className="admin-sizes">
              {standardSizes.map((size) => {
                const checked = form.sizes.includes(size)
                return (
                  <button
                    key={size}
                    type="button"
                    className={`size-btn ${checked ? 'is-active' : ''}`}
                    onClick={() =>
                      update({
                        sizes: checked ? form.sizes.filter((item) => item !== size) : [...form.sizes, size],
                      })
                    }
                    aria-pressed={checked}
                  >
                    {size}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="admin-fieldset">
            <span>Etiquetas y visibilidad</span>
            <div className="admin-flags">
              <label className="checkbox">
                <input type="checkbox" checked={form.featured} onChange={(event) => update({ featured: event.target.checked })} />
                <span>Destacado en inicio</span>
              </label>
              <label className="checkbox">
                <input type="checkbox" checked={form.isNew} onChange={(event) => update({ isNew: event.target.checked })} />
                <span>Novedad</span>
              </label>
              <label className="checkbox">
                <input type="checkbox" checked={form.bestseller} onChange={(event) => update({ bestseller: event.target.checked })} />
                <span>Más vendido</span>
              </label>
              <label className="checkbox">
                <input type="checkbox" checked={form.active} onChange={(event) => update({ active: event.target.checked })} />
                <span>Visible en la tienda</span>
              </label>
              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={form.personalizable}
                  onChange={(event) => update({ personalizable: event.target.checked })}
                />
                <span>Permite personalización</span>
              </label>
            </div>
          </div>

          <details className="admin-advanced">
            <summary>Área de impresión (avanzado)</summary>
            <div className="admin-print-areas">
              {(['front', 'back'] as const).map((side) => (
                <div key={side}>
                  <span>{side === 'front' ? 'Frente' : 'Espalda'}</span>
                  <div className="admin-print-grid">
                    {(['x', 'y', 'width', 'height'] as const).map((key) => (
                      <label key={key} className="field">
                        <span>{key === 'width' ? 'Ancho %' : key === 'height' ? 'Alto %' : key.toUpperCase()}</span>
                        <input
                          type="number"
                          step={0.5}
                          value={form.printAreas[side][key]}
                          onChange={(event) =>
                            update({
                              printAreas: {
                                ...form.printAreas,
                                [side]: { ...form.printAreas[side], [key]: Number(event.target.value) },
                              },
                            })
                          }
                        />
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </details>

          {formError ? (
            <div className="form-alert" role="alert">
              {formError}
            </div>
          ) : null}

          <div className="admin-form__actions">
            <button type="button" className="btn btn--ghost" onClick={closeModal} disabled={saving}>
              Cancelar
            </button>
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? (
                <>
                  <LoaderCircle size={16} className="spin" /> Guardando…
                </>
              ) : (
                <>
                  <Check size={16} /> {editing ? 'Guardar cambios' : 'Crear producto'}
                </>
              )}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
