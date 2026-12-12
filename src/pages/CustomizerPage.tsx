import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Copy,
  Download,
  Eye,
  EyeOff,
  ImagePlus,
  Layers,
  LoaderCircle,
  MoveDown,
  MoveUp,
  RotateCcw,
  Save,
  ShoppingBag,
  Sparkles,
  Trash2,
  Type,
  X,
} from 'lucide-react'
import type {
  DesignElement,
  DesignSide,
  ImageDesignElement,
  Product,
  SavedDesign,
  TextDesignElement,
} from '../types'
import { api } from '../lib/api'
import { readStorage, writeStorage } from '../lib/storage'
import { formatCOP } from '../lib/format'
import { useCart } from '../context/CartContext'
import { useSettings } from '../context/SettingsContext'
import { useToast } from '../context/ToastContext'
import { DesignCanvas } from '../components/customizer/DesignCanvas'
import { Breadcrumbs } from '../components/ui/Breadcrumbs'
import { Seo } from '../components/ui/Seo'
import { ErrorState, Loader } from '../components/ui/Feedback'
import { fontOptions, printColors } from '../data/fonts'

const DESIGNS_KEY = 'anaika:designs'
const MAX_FILE_MB = 8

function uid(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

const quickPhrases = ['ANAIKA', 'CUSTOM CLUB', 'EN TU PIEL', 'TU HISTORIA', '01 — 26']

export function CustomizerPage() {
  const [searchParams] = useSearchParams()
  const { addItem } = useCart()
  const { toast } = useToast()
  const { settings } = useSettings()

  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [productId, setProductId] = useState('')
  const [size, setSize] = useState('')
  const [colorIndex, setColorIndex] = useState(0)
  const [side, setSide] = useState<DesignSide>('front')
  const [sides, setSides] = useState<Record<DesignSide, DesignElement[]>>({ front: [], back: [] })
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [showGuides, setShowGuides] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [savedDesigns, setSavedDesigns] = useState<SavedDesign[]>(() =>
    readStorage<SavedDesign[]>(DESIGNS_KEY, []),
  )
  const [savedOpen, setSavedOpen] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)
  const requestedSlug = searchParams.get('product')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await api.getProducts()
      const list = result.products
      setProducts(list)
      const preferred =
        list.find((item) => item.slug === requestedSlug) ||
        list.find((item) => item.personalizable && item.stock > 0) ||
        list.find((item) => item.personalizable)
      if (preferred) {
        setProductId(preferred.id)
        setSize(preferred.sizes.includes('M') ? 'M' : preferred.sizes[0] || '')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No pudimos cargar las prendas.')
    } finally {
      setLoading(false)
    }
  }, [requestedSlug])

  useEffect(() => {
    void load()
  }, [load])

  const product = useMemo(
    () => products.find((item) => item.id === productId) || products[0],
    [products, productId],
  )

  const color = product?.colors[colorIndex] || product?.colors[0]
  const currentElements = sides[side]
  const selected = currentElements.find((element) => element.id === selectedId) || null

  useEffect(() => {
    if (!product) return
    setColorIndex(0)
    setSize((current) => (product.sizes.includes(current) ? current : product.sizes.includes('M') ? 'M' : product.sizes[0]))
  }, [product])

  const setSideElements = useCallback(
    (target: DesignSide, next: DesignElement[]) => {
      setSides((current) => ({ ...current, [target]: next }))
    },
    [],
  )

  const patchElement = (id: string, patch: Partial<DesignElement>) => {
    setSides((current) => ({
      ...current,
      [side]: current[side].map((element) => (element.id === id ? { ...element, ...patch } : element)),
    }))
  }

  const deleteElement = (id: string) => {
    setSides((current) => ({ ...current, [side]: current[side].filter((element) => element.id !== id) }))
    setSelectedId(null)
  }

  const addText = (text = 'Tu texto') => {
    const element: TextDesignElement = {
      id: uid('txt'),
      type: 'text',
      text,
      x: 50,
      y: 50,
      rotation: 0,
      opacity: 1,
      zIndex: Math.max(1, ...currentElements.map((item) => item.zIndex + 1)),
      fontFamily: '"DM Sans", sans-serif',
      fontSize: 8,
      color: '#0b0b0c',
      fontWeight: 700,
      fontStyle: 'normal',
      letterSpacing: 0.02,
      textAlign: 'center',
    }
    setSides((current) => ({ ...current, [side]: [...current[side], element] }))
    setSelectedId(element.id)
  }

  const addImageFromUrl = (src: string, aspect: number) => {
    const element: ImageDesignElement = {
      id: uid('img'),
      type: 'image',
      src,
      aspect,
      width: 34,
      x: 50,
      y: 50,
      rotation: 0,
      opacity: 1,
      zIndex: Math.max(1, ...currentElements.map((item) => item.zIndex + 1)),
    }
    setSides((current) => ({ ...current, [side]: [...current[side], element] }))
    setSelectedId(element.id)
  }

  const handleFile = async (file: File) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowed.includes(file.type)) {
      toast('Formato no permitido. Sube una imagen JPG, PNG o WEBP.', 'error')
      return
    }
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      toast(`La imagen supera los ${MAX_FILE_MB} MB. Comprime el archivo e intenta de nuevo.`, 'error')
      return
    }
    setUploading(true)
    try {
      const [{ url }, dimensions] = await Promise.all([
        api.uploadImage(file),
        new Promise<{ aspect: number }>((resolve) => {
          const image = new Image()
          image.onload = () => resolve({ aspect: image.naturalWidth / Math.max(1, image.naturalHeight) })
          image.onerror = () => resolve({ aspect: 1 })
          image.src = URL.createObjectURL(file)
        }),
      ])
      addImageFromUrl(url, dimensions.aspect || 1)
      toast('Imagen añadida al diseño.')
    } catch (err) {
      toast(err instanceof Error ? err.message : 'No pudimos subir la imagen.', 'error')
    } finally {
      setUploading(false)
      if (fileInput.current) fileInput.current.value = ''
    }
  }

  const duplicate = () => {
    if (!selected) return
    const copy: DesignElement = {
      ...selected,
      id: uid(selected.type),
      x: clamp(selected.x + 4, 0, 100),
      y: clamp(selected.y + 4, 0, 100),
      zIndex: Math.max(0, ...currentElements.map((item) => item.zIndex)) + 1,
    }
    setSides((current) => ({ ...current, [side]: [...current[side], copy] }))
    setSelectedId(copy.id)
  }

  const reorder = (id: string, direction: 1 | -1) => {
    const sorted = [...currentElements].sort((a, b) => a.zIndex - b.zIndex)
    const index = sorted.findIndex((element) => element.id === id)
    const swapIndex = index + direction
    if (index === -1 || swapIndex < 0 || swapIndex >= sorted.length) return
    const a = sorted[index]
    const b = sorted[swapIndex]
    const aZ = a.zIndex
    const bZ = b.zIndex
    setSides((current) => ({
      ...current,
      [side]: current[side].map((element) =>
        element.id === a.id
          ? { ...element, zIndex: bZ }
          : element.id === b.id
            ? { ...element, zIndex: aZ }
            : element,
      ),
    }))
  }

  const clearSide = () => {
    if (!currentElements.length) return
    setSides((current) => ({ ...current, [side]: [] }))
    setSelectedId(null)
    toast(`Diseño de ${side === 'front' ? 'frente' : 'espalda'} eliminado.`, 'info')
  }

  const totalElements = sides.front.length + sides.back.length

  const saveDesign = () => {
    if (!product || !color) return
    if (!totalElements) {
      toast('Añade al menos una imagen o texto antes de guardar.', 'error')
      return
    }
    setSaving(true)
    const design: SavedDesign = {
      id: uid('dsn'),
      savedAt: new Date().toISOString(),
      productId: product.id,
      productName: product.name,
      productSlug: product.slug,
      size,
      side,
      sides,
      color,
      garmentType: product.garmentType,
      printAreas: product.printAreas,
    }
    const next = [design, ...savedDesigns].slice(0, 12)
    setSavedDesigns(next)
    writeStorage(DESIGNS_KEY, next)
    window.setTimeout(() => setSaving(false), 350)
    toast('Diseño guardado en este dispositivo.')
  }

  const loadDesign = (design: SavedDesign) => {
    const match = products.find((item) => item.slug === design.productSlug)
    if (match) {
      setProductId(match.id)
      const index = match.colors.findIndex((item) => item.name === design.color.name)
      setColorIndex(index >= 0 ? index : 0)
    }
    setSides(design.sides)
    setSide(design.side)
    setSelectedId(null)
    setSavedOpen(false)
    toast(`Diseño "${design.productName}" cargado.`)
  }

  const removeSaved = (id: string) => {
    const next = savedDesigns.filter((design) => design.id !== id)
    setSavedDesigns(next)
    writeStorage(DESIGNS_KEY, next)
  }

  const addToCart = () => {
    if (!product || !color) return
    if (product.stock <= 0) {
      toast('Esta prenda está agotada por ahora.', 'error')
      return
    }
    if (!size) {
      toast('Selecciona una talla.', 'error')
      return
    }
    const hasDesign = totalElements > 0
    addItem({
      key: `${product.id}|${size}|${color.name}|${hasDesign ? Date.now() : 'plain'}`,
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.images[0],
      unitPrice: product.price,
      quantity: 1,
      size,
      color,
      personalization: hasDesign
        ? {
            side,
            sides,
            color: color.hex,
            colorName: color.name,
            garmentType: product.garmentType,
            printAreas: product.printAreas,
          }
        : undefined,
    })
    toast(hasDesign ? 'Tu prenda personalizada está en la bolsa.' : 'Prenda añadida a la bolsa.')
  }

  if (loading) {
    return (
      <div className="page">
        <div className="container container--narrow">
          <Loader label="Preparando el editor…" />
        </div>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="page">
        <div className="container container--narrow">
          <Seo title="Personaliza tu suéter" description="Crea un diseño único con nuestro editor en línea." />
          <ErrorState text={error || 'No encontramos prendas disponibles para personalizar.'} onRetry={load} />
        </div>
      </div>
    )
  }

  return (
    <div className="customizer-page">
      <Seo
        title={`Personaliza tu ${product.name}`}
        description="Sube imágenes, agrega textos y ajusta cada detalle. Visualiza el frente y la espalda de tu prenda antes de comprar."
      />
      <div className="container">
        <Breadcrumbs items={[{ label: 'Inicio', to: '/' }, { label: 'Personalizar' }, { label: product.name }]} />
        <div className="customizer-head">
          <div>
            <span className="eyebrow">EL EDITOR ANAIKA</span>
            <h1>
              Diseña tu <em>pieza.</em>
            </h1>
          </div>
          <Link to={`/producto/${product.slug}`} className="text-link">
            <ArrowLeft size={15} /> Volver al producto
          </Link>
        </div>
      </div>

      <div className="container customizer-grid">
        <section className="customizer-stage" aria-label="Lienzo de diseño">
          <div className="customizer-stage__bar">
            <div className="segmented" role="tablist" aria-label="Vista de la prenda">
              <button
                type="button"
                role="tab"
                aria-selected={side === 'front'}
                className={side === 'front' ? 'is-active' : ''}
                onClick={() => {
                  setSide('front')
                  setSelectedId(null)
                }}
              >
                Frente {sides.front.length ? <span>{sides.front.length}</span> : null}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={side === 'back'}
                className={side === 'back' ? 'is-active' : ''}
                onClick={() => {
                  setSide('back')
                  setSelectedId(null)
                }}
              >
                Espalda {sides.back.length ? <span>{sides.back.length}</span> : null}
              </button>
            </div>
            <div className="customizer-stage__tools">
              <button
                type="button"
                className={`chip ${showGuides ? 'is-active' : ''}`}
                onClick={() => setShowGuides((value) => !value)}
                aria-pressed={showGuides}
              >
                {showGuides ? <Eye size={14} /> : <EyeOff size={14} />} Guías
              </button>
              <button type="button" className="chip" onClick={clearSide} disabled={!currentElements.length}>
                <RotateCcw size={14} /> Limpiar
              </button>
            </div>
          </div>

          <div className="customizer-stage__canvas-wrap">
            <DesignCanvas
              garmentType={product.garmentType}
              color={color?.hex || '#e9dfce'}
              side={side}
              area={product.printAreas[side]}
              elements={currentElements}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onChange={(next) => setSideElements(side, next)}
              showGuides={showGuides}
            />
          </div>

          <div className="customizer-stage__foot">
            <span>
              <AlertCircle size={14} /> Arrastra para mover. Usa los tiradores para escalar y rotar.
            </span>
            <span className="customizer-stage__count">
              {totalElements} {totalElements === 1 ? 'elemento' : 'elementos'} en tu diseño
            </span>
          </div>
        </section>

        <aside className="customizer-panel" aria-label="Herramientas de personalización">
          <div className="panel-block">
            <span className="panel-label">Prenda</span>
            <label className="field">
              <span className="sr-only">Elige la prenda</span>
              <div className="select-wrap">
                <select value={product.id} onChange={(event) => setProductId(event.target.value)}>
                  {products
                    .filter((item) => item.personalizable && item.active)
                    .map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} — {formatCOP(item.price)}
                      </option>
                    ))}
                </select>
                <ChevronDown size={16} aria-hidden="true" />
              </div>
            </label>
            <div className="panel-meta">
              <span>{product.category}</span>
              <strong>{formatCOP(product.price)}</strong>
            </div>
          </div>

          <div className="panel-block">
            <span className="panel-label">Talla</span>
            <div className="size-row size-row--compact">
              {product.sizes.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={`size-btn ${size === option ? 'is-active' : ''}`}
                  onClick={() => setSize(option)}
                  aria-pressed={size === option}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div className="panel-block">
            <span className="panel-label">
              Color de la prenda <em>{color?.name}</em>
            </span>
            <div className="color-row color-row--compact">
              {product.colors.map((option, index) => (
                <button
                  key={option.name}
                  type="button"
                  className={`color-swatch ${colorIndex === index ? 'is-active' : ''}`}
                  onClick={() => setColorIndex(index)}
                  aria-pressed={colorIndex === index}
                  aria-label={option.name}
                  title={option.name}
                >
                  <span style={{ background: option.hex }} />
                </button>
              ))}
            </div>
            {product.stock > 0 && product.stock <= 7 ? (
              <p className="stock-note">Quedan {product.stock} unidades de esta prenda.</p>
            ) : null}
          </div>

          <div className="panel-block">
            <span className="panel-label">Herramientas</span>
            <div className="tool-grid">
              <button
                type="button"
                className="tool-btn"
                onClick={() => fileInput.current?.click()}
                disabled={uploading}
              >
                {uploading ? <LoaderCircle size={18} className="spin" /> : <ImagePlus size={18} />}
                <span>{uploading ? 'Subiendo…' : 'Subir imagen'}</span>
              </button>
              <button type="button" className="tool-btn" onClick={() => addText()}>
                <Type size={18} />
                <span>Añadir texto</span>
              </button>
            </div>
            <input
              ref={fileInput}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              hidden
              onChange={(event) => {
                const file = event.target.files?.[0]
                if (file) void handleFile(file)
              }}
            />
            <div className="quick-phrases">
              {quickPhrases.slice(0, 4).map((phrase) => (
                <button key={phrase} type="button" onClick={() => addText(phrase)}>
                  {phrase}
                </button>
              ))}
            </div>
            <p className="tool-note">
              JPG, PNG o WEBP · máximo {MAX_FILE_MB} MB. Usa imágenes nítidas para mejor impresión.
            </p>
          </div>

          {selected ? (
            <div className="panel-block panel-block--selected">
              <div className="panel-label-row">
                <span className="panel-label">{selected.type === 'text' ? 'Texto seleccionado' : 'Imagen seleccionada'}</span>
                <button type="button" className="icon-btn icon-btn--sm" onClick={() => setSelectedId(null)} aria-label="Deseleccionar">
                  <X size={15} />
                </button>
              </div>

              {selected.type === 'text' ? (
                <>
                  <label className="field">
                    <span>Contenido</span>
                    <textarea
                      value={selected.text}
                      rows={2}
                      maxLength={120}
                      onChange={(event) => patchElement(selected.id, { text: event.target.value })}
                    />
                  </label>
                  <label className="field">
                    <span>Tipografía</span>
                    <div className="select-wrap">
                      <select
                        value={selected.fontFamily}
                        onChange={(event) => patchElement(selected.id, { fontFamily: event.target.value })}
                      >
                        {fontOptions.map((font) => (
                          <option key={font.value} value={font.value}>
                            {font.label}
                          </option>
                        ))}
                      </select>
                      <ChevronDown size={16} aria-hidden="true" />
                    </div>
                  </label>
                  <div className="field-row">
                    <label className="field">
                      <span>Tamaño</span>
                      <input
                        type="range"
                        min={3}
                        max={22}
                        step={0.5}
                        value={selected.fontSize}
                        onChange={(event) => patchElement(selected.id, { fontSize: Number(event.target.value) })}
                      />
                    </label>
                    <label className="field">
                      <span>Rotación</span>
                      <input
                        type="range"
                        min={-180}
                        max={180}
                        step={1}
                        value={selected.rotation}
                        onChange={(event) => patchElement(selected.id, { rotation: Number(event.target.value) })}
                      />
                    </label>
                  </div>
                  <div className="field">
                    <span>Color del texto</span>
                    <div className="print-colors">
                      {printColors.map((option) => (
                        <button
                          key={option}
                          type="button"
                          className={`print-color ${selected.color === option ? 'is-active' : ''}`}
                          style={{ background: option }}
                          onClick={() => patchElement(selected.id, { color: option })}
                          aria-label={`Color ${option}`}
                        />
                      ))}
                      <label className="print-color print-color--custom" title="Color personalizado">
                        <input
                          type="color"
                          value={selected.color}
                          onChange={(event) => patchElement(selected.id, { color: event.target.value })}
                        />
                        <span style={{ background: selected.color }} />
                      </label>
                    </div>
                  </div>
                  <div className="field-row">
                    <div className="segmented segmented--sm" role="group" aria-label="Alineación">
                      {(['left', 'center', 'right'] as const).map((align) => (
                        <button
                          key={align}
                          type="button"
                          className={selected.textAlign === align ? 'is-active' : ''}
                          onClick={() => patchElement(selected.id, { textAlign: align })}
                        >
                          {align === 'left' ? 'Izq' : align === 'center' ? 'Centro' : 'Der'}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      className={`chip ${selected.fontStyle === 'italic' ? 'is-active' : ''}`}
                      onClick={() =>
                        patchElement(selected.id, { fontStyle: selected.fontStyle === 'italic' ? 'normal' : 'italic' })
                      }
                    >
                      <em>Itálica</em>
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <label className="field">
                    <span>Tamaño de la imagen</span>
                    <input
                      type="range"
                      min={6}
                      max={100}
                      step={0.5}
                      value={selected.width}
                      onChange={(event) => patchElement(selected.id, { width: Number(event.target.value) })}
                    />
                  </label>
                  <label className="field">
                    <span>Rotación</span>
                    <input
                      type="range"
                      min={-180}
                      max={180}
                      step={1}
                      value={selected.rotation}
                      onChange={(event) => patchElement(selected.id, { rotation: Number(event.target.value) })}
                    />
                  </label>
                </>
              )}

              <div className="field-row field-row--end">
                <button type="button" className="chip" onClick={() => reorder(selected.id, 1)} title="Traer al frente">
                  <MoveUp size={14} /> Frente
                </button>
                <button type="button" className="chip" onClick={() => reorder(selected.id, -1)} title="Enviar atrás">
                  <MoveDown size={14} /> Atrás
                </button>
                <button type="button" className="chip" onClick={duplicate}>
                  <Copy size={14} /> Duplicar
                </button>
                <button type="button" className="chip chip--danger" onClick={() => deleteElement(selected.id)}>
                  <Trash2 size={14} /> Eliminar
                </button>
              </div>
            </div>
          ) : null}

          <div className="panel-block">
            <div className="panel-label-row">
              <span className="panel-label">
                <Layers size={14} /> Capas · {side === 'front' ? 'Frente' : 'Espalda'}
              </span>
            </div>
            {currentElements.length === 0 ? (
              <p className="panel-empty">Aún no hay elementos en esta vista. Sube una imagen o añade texto.</p>
            ) : (
              <ul className="layer-list">
                {[...currentElements]
                  .sort((a, b) => b.zIndex - a.zIndex)
                  .map((element) => (
                    <li key={element.id}>
                      <button
                        type="button"
                        className={selectedId === element.id ? 'is-active' : ''}
                        onClick={() => setSelectedId(element.id)}
                      >
                        <span className="layer-list__icon">
                          {element.type === 'text' ? <Type size={14} /> : <ImagePlus size={14} />}
                        </span>
                        <span className="layer-list__text">
                          {element.type === 'text' ? element.text || 'Texto' : 'Imagen'}
                        </span>
                      </button>
                    </li>
                  ))}
              </ul>
            )}
          </div>

          <div className="panel-block panel-block--saved">
            <button
              type="button"
              className="saved-toggle"
              onClick={() => setSavedOpen((value) => !value)}
              aria-expanded={savedOpen}
            >
              <span>
                <Download size={15} /> Mis diseños guardados
              </span>
              <span>{savedDesigns.length}</span>
            </button>
            {savedOpen ? (
              savedDesigns.length ? (
                <ul className="saved-list">
                  {savedDesigns.map((design) => (
                    <li key={design.id}>
                      <button type="button" className="saved-list__load" onClick={() => loadDesign(design)}>
                        <strong>{design.productName}</strong>
                        <span>
                          {design.size} · {design.color.name} ·{' '}
                          {new Date(design.savedAt).toLocaleDateString('es-CO', { day: '2-digit', month: 'short' })}
                        </span>
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn--sm"
                        onClick={() => removeSaved(design.id)}
                        aria-label="Eliminar diseño guardado"
                      >
                        <Trash2 size={14} />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="panel-empty">Guarda un diseño y vuelve cuando quieras. Se conserva en este dispositivo.</p>
              )
            ) : null}
          </div>

          <div className="panel-actions">
            <button type="button" className="btn btn--outline btn--full" onClick={saveDesign} disabled={saving}>
              <Save size={16} /> {saving ? 'Guardando…' : 'Guardar diseño'}
            </button>
            <button type="button" className="btn btn--primary btn--full" onClick={addToCart}>
              <ShoppingBag size={16} /> Añadir a la bolsa
            </button>
            <button type="button" className="panel-link" onClick={addToCart}>
              {formatCOP(product.price)} · Personalización incluida
            </button>
            <p className="panel-actions__note">
              ¿Necesitas ayuda?{' '}
              <a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noreferrer">
                Escríbenos por WhatsApp
              </a>
            </p>
          </div>
        </aside>
      </div>

      <div className="customizer-mobile-cta">
        <div>
          <strong>{product.name}</strong>
          <span>{size} · {color?.name}</span>
        </div>
        <button type="button" className="btn btn--primary" onClick={addToCart}>
          <Sparkles size={16} /> Añadir
        </button>
      </div>

      <div className="container customizer-bottom">
        <p>
          Las prendas se producen a pedido después de confirmar tu compra. Revisa tu diseño con detalle antes de
          añadirlo a la bolsa: así garantizamos que llegue exactamente como lo imaginaste.
        </p>
        <Link to="/preguntas-frecuentes" className="text-link">
          Preguntas sobre personalización <ArrowRight size={15} />
        </Link>
      </div>
    </div>
  )
}
