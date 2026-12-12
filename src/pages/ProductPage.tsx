import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Heart,
  Ruler,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react'
import type { Product } from '../types'
import { api } from '../lib/api'
import { formatCOP } from '../lib/format'
import { useCart } from '../context/CartContext'
import { useSettings } from '../context/SettingsContext'
import { useToast } from '../context/ToastContext'
import { Seo } from '../components/ui/Seo'
import { Breadcrumbs } from '../components/ui/Breadcrumbs'
import { Accordion } from '../components/ui/Accordion'
import { ErrorState, Loader } from '../components/ui/Feedback'
import { ProductCard } from '../components/product/ProductCard'
import { QuantityStepper } from '../components/ui/QuantityStepper'
import { cn } from '../lib/cn'

export function ProductPage() {
  const { slug = '' } = useParams()
  const navigate = useNavigate()
  const { addItem } = useCart()
  const { toast } = useToast()
  const { settings } = useSettings()

  const [product, setProduct] = useState<Product | null>(null)
  const [related, setRelated] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [imageIndex, setImageIndex] = useState(0)
  const [colorIndex, setColorIndex] = useState(0)
  const [size, setSize] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [sizeGuide, setSizeGuide] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [productResult, allResult] = await Promise.all([api.getProduct(slug), api.getProducts()])
      setProduct(productResult.product)
      setImageIndex(0)
      setColorIndex(0)
      const sizes = productResult.product.sizes
      setSize(sizes.includes('M') ? 'M' : sizes[0] || '')
      setRelated(
        allResult.products
          .filter((item) => item.id !== productResult.product.id)
          .sort((a, b) => Number(b.category === productResult.product.category) - Number(a.category === productResult.product.category))
          .slice(0, 4),
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No pudimos encontrar esta prenda.')
    } finally {
      setLoading(false)
    }
  }, [slug])

  useEffect(() => {
    void load()
  }, [load])

  const color = product?.colors[colorIndex]
  const soldOut = !product || product.stock <= 0
  const canPersonalize = Boolean(product?.personalizable && !soldOut)

  const addToBag = (goToCheckout = false) => {
    if (!product || !color) return
    if (!size) {
      toast('Selecciona una talla para continuar.', 'error')
      return
    }
    addItem({
      key: `${product.id}|${size}|${color.name}|${Date.now()}`,
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.images[0],
      unitPrice: product.price,
      quantity,
      size,
      color,
    })
    if (goToCheckout) navigate('/checkout')
    else toast('Prenda añadida a tu bolsa.')
  }

  const accordionItems = useMemo(() => {
    if (!product) return []
    return [
      {
        question: 'Descripción y composición',
        answer: (
          <div className="product-accordion-text">
            <p>{product.description}</p>
            <p className="muted">{product.story}</p>
            <dl>
              <div>
                <dt>Composición</dt>
                <dd>{product.composition}</dd>
              </div>
              <div>
                <dt>Calce</dt>
                <dd>{product.fit}</dd>
              </div>
            </dl>
          </div>
        ),
      },
      {
        question: 'Cuidados de la prenda',
        answer: (
          <div className="product-accordion-text">
            <p>{product.care}</p>
            <p className="muted">
              Para conservar la personalización: lava del revés, evita el blanqueador y no planches directamente
              sobre el diseño.
            </p>
          </div>
        ),
      },
      {
        question: 'Envíos y producción',
        answer: (
          <div className="product-accordion-text">
            <p>
              Las prendas personalizadas se producen después de confirmar tu pedido. El tiempo estimado es de 5 a 8
              días hábiles de producción más el transporte.
            </p>
            <p className="muted">
              Envío gratis en compras desde {formatCOP(settings.freeShippingThreshold)}. Envíos a toda Colombia.
            </p>
          </div>
        ),
      },
      {
        question: 'Cambios y devoluciones',
        answer: (
          <div className="product-accordion-text">
            <p>
              Las prendas personalizadas no tienen cambio por diseño. Si tu pedido llega con un defecto o no
              corresponde a lo aprobado, escríbenos dentro de los 5 días siguientes a la entrega.
            </p>
            <Link to="/cambios" className="text-link">
              Ver política completa <ArrowRight size={14} />
            </Link>
          </div>
        ),
      },
    ]
  }, [product, settings.freeShippingThreshold])

  if (loading) {
    return (
      <div className="page">
        <div className="container">
          <Loader label="Cargando prenda…" />
        </div>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="page">
        <div className="container container--narrow">
          <ErrorState
            title="No encontramos esta prenda"
            text={error || 'Puede que el producto ya no esté disponible.'}
            onRetry={load}
          />
          <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
            <Link to="/tienda" className="btn btn--outline">
              Volver a la tienda
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page product-page">
      <Seo
        title={product.name}
        description={product.shortDescription}
        image={product.images[0]}
        type="product"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: product.name,
          image: product.images,
          description: product.description,
          brand: { '@type': 'Brand', name: 'ANAIKA' },
          offers: {
            '@type': 'Offer',
            priceCurrency: 'COP',
            price: product.price,
            availability: soldOut ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
          },
        }}
      />
      <div className="container">
        <Breadcrumbs
          items={[
            { label: 'Inicio', to: '/' },
            { label: 'Tienda', to: '/tienda' },
            { label: product.category, to: `/tienda?category=${encodeURIComponent(product.category)}` },
            { label: product.name },
          ]}
        />

        <div className="product-layout">
          <div className="product-gallery">
            <div className="product-gallery__main">
              <img src={product.images[imageIndex]} alt={`${product.name} — vista ${imageIndex + 1}`} />
              {product.badge ? <span className="badge product-gallery__badge">{product.badge}</span> : null}
              {soldOut ? <span className="badge badge--muted product-gallery__badge">Agotado</span> : null}
              {product.images.length > 1 ? (
                <div className="product-gallery__nav">
                  <button
                    type="button"
                    onClick={() => setImageIndex((index) => (index - 1 + product.images.length) % product.images.length)}
                    aria-label="Imagen anterior"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <span>
                    {imageIndex + 1} / {product.images.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setImageIndex((index) => (index + 1) % product.images.length)}
                    aria-label="Imagen siguiente"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              ) : null}
            </div>

            {product.images.length > 1 ? (
              <div className="product-gallery__thumbs" role="tablist" aria-label="Imágenes del producto">
                {product.images.map((image, index) => (
                  <button
                    key={image}
                    type="button"
                    role="tab"
                    aria-selected={imageIndex === index}
                    className={imageIndex === index ? 'is-active' : ''}
                    onClick={() => setImageIndex(index)}
                  >
                    <img src={image} alt={`${product.name} miniatura ${index + 1}`} loading="lazy" />
                  </button>
                ))}
              </div>
            ) : null}

            <div className="product-gallery__notes">
              <span>
                <Truck size={16} /> Envío gratis desde {formatCOP(settings.freeShippingThreshold)}
              </span>
              <span>
                <ShieldCheck size={16} /> Pago coordinado y seguro
              </span>
            </div>
          </div>

          <div className="product-info">
            <div className="product-info__top">
              <span className="eyebrow">{product.category}</span>
              <button type="button" className="icon-btn product-fav" aria-label="Guardar en favoritos" title="Muy pronto: favoritos">
                <Heart size={18} />
              </button>
            </div>

            <h1>{product.name}</h1>
            <p className="product-info__lead">{product.shortDescription}</p>

            <div className="product-price">
              <strong>{formatCOP(product.price)}</strong>
              {product.compareAtPrice ? <s>{formatCOP(product.compareAtPrice)}</s> : null}
              <span>COP</span>
            </div>
            <p className="product-payment-note">Personalización estándar incluida en el precio.</p>

            <div className="product-option">
              <div className="option-head">
                <span>Color</span>
                <em>{color?.name}</em>
              </div>
              <div className="color-row">
                {product.colors.map((option, index) => (
                  <button
                    key={option.name}
                    type="button"
                    className={cn('color-swatch', colorIndex === index && 'is-active')}
                    onClick={() => setColorIndex(index)}
                    aria-pressed={colorIndex === index}
                    aria-label={option.name}
                    title={option.name}
                  >
                    <span style={{ background: option.hex }} />
                  </button>
                ))}
              </div>
            </div>

            <div className="product-option">
              <div className="option-head">
                <span>Talla</span>
                <button type="button" className="size-guide-link" onClick={() => setSizeGuide((value) => !value)}>
                  <Ruler size={14} /> Guía de tallas
                </button>
              </div>
              <div className="size-row">
                {product.sizes.map((option) => (
                  <button
                    key={option}
                    type="button"
                    className={cn('size-btn', size === option && 'is-active')}
                    onClick={() => setSize(option)}
                    aria-pressed={size === option}
                  >
                    {option}
                  </button>
                ))}
              </div>
              {sizeGuide ? (
                <div className="size-guide">
                  <p>Medidas aproximadas de la prenda (ancho × largo en cm):</p>
                  <table>
                    <thead>
                      <tr>
                        <th>Talla</th>
                        <th>Ancho</th>
                        <th>Largo</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        ['XS', '52', '62'],
                        ['S', '55', '65'],
                        ['M', '58', '68'],
                        ['L', '61', '71'],
                        ['XL', '64', '74'],
                        ['XXL', '67', '77'],
                      ].map(([talla, ancho, largo]) => (
                        <tr key={talla}>
                          <td>{talla}</td>
                          <td>{ancho}</td>
                          <td>{largo}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="muted">Calce relaxed/oversized. Si dudas entre dos tallas, elige la menor.</p>
                </div>
              ) : null}
            </div>

            <div className="product-option">
              <div className="option-head">
                <span>Cantidad</span>
                <em className={soldOut ? 'out' : product.stock <= 7 ? 'low' : ''}>
                  {soldOut ? 'Agotado' : product.stock <= 7 ? `Quedan ${product.stock}` : 'Disponible'}
                </em>
              </div>
              <div className="product-buy-row">
                <QuantityStepper value={quantity} onChange={setQuantity} max={Math.min(10, product.stock || 1)} />
                <button
                  type="button"
                  className="btn btn--primary btn--grow"
                  onClick={() => addToBag(false)}
                  disabled={soldOut}
                >
                  Añadir a la bolsa <ArrowRight size={16} />
                </button>
              </div>
              <button type="button" className="btn btn--dark btn--full" onClick={() => addToBag(true)} disabled={soldOut}>
                Comprar ahora
              </button>
              {canPersonalize ? (
                <Link to={`/personalizar?product=${product.slug}`} className="btn btn--outline btn--full personalize-cta">
                  <Sparkles size={16} /> Personaliza tu suéter
                </Link>
              ) : null}
            </div>

            <div className="product-assurance">
              <span>
                <Truck size={15} /> Producido a pedido
              </span>
              <span>
                <ShieldCheck size={15} /> Calidad garantizada
              </span>
              <a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noreferrer">
                ¿Dudas? Escríbenos
              </a>
            </div>

            <div className="product-accordion">
              <Accordion items={accordionItems} defaultOpen={0} />
            </div>
          </div>
        </div>

        {related.length ? (
          <section className="section product-related">
            <div className="section-head">
              <div>
                <span className="eyebrow">TAMBIÉN TE PUEDE GUSTAR</span>
                <h2>
                  Otras piezas para <em>tu historia.</em>
                </h2>
              </div>
              <Link to="/tienda" className="text-link">
                Ver toda la colección <ArrowRight size={15} />
              </Link>
            </div>
            <div className="product-grid">
              {related.map((item, index) => (
                <ProductCard product={item} index={index} key={item.id} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  )
}
