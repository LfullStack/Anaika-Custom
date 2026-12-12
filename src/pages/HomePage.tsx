import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Asterisk,
  MoveUpRight,
  Palette,
  Sparkles,
  Star,
} from 'lucide-react'
import type { Product } from '../types'
import { api } from '../lib/api'
import { steps, testimonials, values } from '../data/site'
import { Seo } from '../components/ui/Seo'
import { Reveal } from '../components/ui/Reveal'
import { ProductCard, ProductGridSkeleton } from '../components/product/ProductCard'
import { ErrorState } from '../components/ui/Feedback'
import { useSettings } from '../context/SettingsContext'

function SpinningBadge() {
  return (
    <Link to="/personalizar" className="hero-spin" aria-label="Ir al personalizador">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <defs>
          <path
            id="hero-circle"
            d="M60,60 m-43,0 a43,43 0 1,1 86,0 a43,43 0 1,1 -86,0"
          />
        </defs>
        <text>
          <textPath href="#hero-circle" startOffset="0%">
            PERSONALIZA · CREA · LLEVA · PERSONALIZA · CREA ·
          </textPath>
        </text>
      </svg>
      <span>
        <Asterisk size={22} />
      </span>
    </Link>
  )
}

function Hero() {
  return (
    <section className="hero">
      <div className="container hero__grid">
        <div className="hero__copy">
          <span className="eyebrow reveal is-visible">
            <span className="eyebrow__dot" /> CUSTOM DESIGN · HECHO A TU MEDIDA
          </span>
          <h1 className="hero__title">
            Tu suéter.
            <em>Tu historia.</em>
          </h1>
          <p className="hero__lead">
            Una foto, una frase, un dibujo. Convierte una prenda ANAIKA en algo que solo existe
            para ti, con nuestro editor de diseño en línea.
          </p>
          <div className="hero__actions">
            <Link to="/personalizar" className="btn btn--primary btn--large">
              Personaliza tu suéter <ArrowRight size={17} />
            </Link>
            <Link to="/tienda" className="btn btn--outline btn--large">
              Ver la colección
            </Link>
          </div>
          <div className="hero__proof">
            <div>
              <strong>08</strong>
              <span>prendas base para intervenir</span>
            </div>
            <div>
              <strong>03</strong>
              <span>pasos para hacerlo tuyo</span>
            </div>
            <div>
              <strong>100%</strong>
              <span>producido a pedido</span>
            </div>
          </div>
        </div>

        <div className="hero__visual">
          <div className="hero__frame">
            <img
              className="hero__image"
              src="/images/editorial/hero.jpg"
              alt="Mujer con suéter oversized personalizado ANAIKA en un estudio cálido"
              fetchPriority="high"
              decoding="async"
            />
            <div className="hero__image-caption">
              <span>EDITORIAL 01</span>
              <p>El suéter como lienzo.</p>
            </div>
          </div>
          <div className="hero__secondary">
            <img
              src="/images/editorial/hero-secondary.jpg"
              alt="Suéter de punto texturizado ANAIKA"
              loading="lazy"
              decoding="async"
            />
            <span>Tu diseño, en grande.</span>
          </div>
          <SpinningBadge />
          <div className="hero__swatch" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </div>
        </div>
      </div>

      <div className="ticker" aria-hidden="true">
        <div className="ticker__track">
          {[0, 1].map((group) => (
            <div className="ticker__group" key={group}>
              <span>HECHO A TU MEDIDA</span>
              <Asterisk size={15} />
              <span>ALGODÓN PREMIUM</span>
              <Asterisk size={15} />
              <span>ENVÍOS A TODA COLOMBIA</span>
              <Asterisk size={15} />
              <span>DISEÑA · CREA · LLEVA</span>
              <Asterisk size={15} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Featured({ products }: { products: Product[] }) {
  return (
    <section className="section section--featured">
      <div className="container">
        <Reveal className="section-head">
          <div>
            <span className="eyebrow">SELECCIÓN ANAIKA</span>
            <h2>
              Piezas que empiezan <em>por ti.</em>
            </h2>
          </div>
          <Link to="/tienda" className="text-link">
            Ver toda la colección <MoveUpRight size={16} />
          </Link>
        </Reveal>
        <div className="product-grid product-grid--featured">
          {products.map((product, index) => (
            <ProductCard product={product} index={index} key={product.id} />
          ))}
        </div>
      </div>
    </section>
  )
}

function CustomizeBanner() {
  return (
    <section className="customize-banner">
      <div className="container customize-banner__inner">
        <div className="customize-banner__visual">
          <img
            src="/images/editorial/atelier.jpg"
            alt="Manos bordando una prenda en el atelier ANAIKA"
            loading="lazy"
            decoding="async"
          />
          <div className="customize-banner__stamp">
            <span>HECHO</span>
            <strong>A MANO</strong>
            <span>EN COLOMBIA</span>
          </div>
        </div>
        <div className="customize-banner__content">
          <span className="eyebrow eyebrow--light">EL EDITOR ANAIKA</span>
          <h2>
            Un lienzo.
            <br />
            <em>Infinitas versiones.</em>
          </h2>
          <p>
            Elige la prenda, sube tu imagen y escribe lo que quieras decir. Mueve, escala y rota
            cada elemento dentro del área de impresión hasta que se sienta completamente tuyo.
          </p>
          <ul className="customize-banner__list">
            <li>
              <Palette size={17} /> Tipografías y colores a tu gusto
            </li>
            <li>
              <Sparkles size={17} /> Frente y espalda personalizables
            </li>
            <li>
              <ArrowUpRight size={17} /> Guarda tu diseño y vuelve cuando quieras
            </li>
          </ul>
          <Link to="/personalizar" className="btn btn--light btn--large">
            Abrir el personalizador <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  )
}

function HowItWorks() {
  return (
    <section className="section steps-section">
      <div className="container">
        <Reveal className="section-head section-head--center">
          <div>
            <span className="eyebrow">CÓMO FUNCIONA</span>
            <h2>
              De la idea a tu clóset, <em>en tres pasos.</em>
            </h2>
          </div>
        </Reveal>
        <div className="steps-grid">
          {steps.map((step, index) => (
            <Reveal className="step-card" delay={index * 90} key={step.number}>
              <div className="step-card__top">
                <span className="step-card__number">{step.number}</span>
                {index === 0 ? <Sparkles size={22} /> : index === 1 ? <Palette size={22} /> : <ArrowUpRight size={22} />}
              </div>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
              {index < steps.length - 1 ? <span className="step-card__connector" aria-hidden="true" /> : null}
            </Reveal>
          ))}
        </div>
        <Reveal className="steps-cta">
          <p>¿Ya tienes una idea? Llévala al editor.</p>
          <Link to="/personalizar" className="btn btn--primary">
            Crear mi diseño <ArrowRight size={16} />
          </Link>
        </Reveal>
      </div>
    </section>
  )
}

function NewArrivals({ products }: { products: Product[] }) {
  if (!products.length) return null
  return (
    <section className="section section--new">
      <div className="container">
        <Reveal className="section-head">
          <div>
            <span className="eyebrow">RECIÉN LLEGADO</span>
            <h2>
              Nuevos diseños, <em>nuevas historias.</em>
            </h2>
          </div>
          <Link to="/tienda?sort=new" className="text-link">
            Ver novedades <MoveUpRight size={16} />
          </Link>
        </Reveal>
        <div className="new-arrivals">
          {products.map((product, index) => (
            <Reveal className="new-arrival" delay={index * 70} key={product.id}>
              <Link to={`/producto/${product.slug}`} className="new-arrival__media">
                <img src={product.images[0]} alt={product.name} loading="lazy" decoding="async" />
                <span className="new-arrival__index">0{index + 1}</span>
                <span className="new-arrival__badge">{product.badge || 'Nuevo'}</span>
              </Link>
              <div className="new-arrival__body">
                <div>
                  <span>{product.category}</span>
                  <h3>
                    <Link to={`/producto/${product.slug}`}>{product.name}</Link>
                  </h3>
                </div>
                <Link
                  to={`/personalizar?product=${product.slug}`}
                  className="round-link"
                  aria-label={`Personalizar ${product.name}`}
                >
                  <ArrowUpRight size={18} />
                </Link>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function Bestsellers({ products }: { products: Product[] }) {
  if (!products.length) return null
  return (
    <section className="section bestsellers">
      <div className="container">
        <Reveal className="section-head section-head--light">
          <div>
            <span className="eyebrow eyebrow--light">LOS FAVORITOS</span>
            <h2>
              Se repiten por <em>una razón.</em>
            </h2>
          </div>
          <Link to="/tienda" className="text-link text-link--light">
            Explorar la tienda <MoveUpRight size={16} />
          </Link>
        </Reveal>
        <div className="product-grid product-grid--bestsellers">
          {products.map((product, index) => (
            <ProductCard product={product} index={index} key={product.id} />
          ))}
        </div>
      </div>
    </section>
  )
}

function Editorial() {
  return (
    <section className="section editorial">
      <div className="container editorial__grid">
        <Reveal className="editorial__media">
          <img
            src="/images/editorial/packaging.jpg"
            alt="Prendas ANAIKA dobladas con papel de seda y cinta fucsia"
            loading="lazy"
            decoding="async"
          />
          <div className="editorial__tag">
            <span>ANAIKA</span>
            <em>Custom Design</em>
            <p>Hecho para contar algo.</p>
          </div>
        </Reveal>
        <div className="editorial__content">
          <Reveal>
            <span className="eyebrow">EL DETALLE</span>
            <h2>
              No es solo ropa.
              <br />
              <em>Es tu punto de vista.</em>
            </h2>
          </Reveal>
          <div className="editorial__values">
            {values.map((value, index) => (
              <Reveal className="value-row" delay={index * 80} key={value.title}>
                <span>0{index + 1}</span>
                <div>
                  <h3>{value.title}</h3>
                  <p>{value.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Link to="/nosotros" className="text-link">
            Conoce ANAIKA <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  )
}

function Testimonials() {
  return (
    <section className="section testimonials">
      <div className="container">
        <Reveal className="section-head section-head--center">
          <div>
            <span className="eyebrow">COMUNIDAD ANAIKA</span>
            <h2>
              Historias que ya <em>existen.</em>
            </h2>
          </div>
        </Reveal>
        <div className="testimonials-grid">
          {testimonials.map((testimonial, index) => (
            <Reveal className="testimonial-card" delay={index * 80} key={testimonial.name}>
              <div className="testimonial-card__stars" aria-label="5 de 5 estrellas">
                {Array.from({ length: 5 }).map((_, star) => (
                  <Star size={13} key={star} fill="currentColor" />
                ))}
              </div>
              <blockquote>“{testimonial.quote}”</blockquote>
              <footer>
                <span className="testimonial-card__avatar">{testimonial.name.charAt(0)}</span>
                <div>
                  <strong>{testimonial.name}</strong>
                  <span>{testimonial.detail}</span>
                </div>
              </footer>
            </Reveal>
          ))}
        </div>
        <p className="testimonials__note">
          Historias compartidas por nuestra comunidad. Contenido demostrativo editable.
        </p>
      </div>
    </section>
  )
}

function FinalCta() {
  const { settings } = useSettings()
  return (
    <section className="final-cta">
      <div className="final-cta__marquee" aria-hidden="true">
        <span>HAZLO TUYO</span>
        <Asterisk />
        <span>HAZLO TUYO</span>
        <Asterisk />
        <span>HAZLO TUYO</span>
        <Asterisk />
        <span>HAZLO TUYO</span>
      </div>
      <div className="container final-cta__inner">
        <Reveal className="final-cta__copy">
          <span className="eyebrow eyebrow--light">TU TURNO</span>
          <h2>
            Tu historia
            <br />
            <em>empieza aquí.</em>
          </h2>
          <p>
            Elige una prenda, abre el editor y crea algo que no vas a encontrar en ningún otro
            lugar. Nosotros lo hacemos realidad.
          </p>
          <div className="final-cta__actions">
            <Link to="/personalizar" className="btn btn--primary btn--large">
              Diseñar mi suéter <ArrowRight size={17} />
            </Link>
            <a
              href={`https://wa.me/${settings.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="btn btn--outline-light btn--large"
            >
              Hablar con ANAIKA
            </a>
          </div>
        </Reveal>
        <Reveal className="final-cta__media" delay={120}>
          <img src="/images/editorial/hero.jpg" alt="Suéter personalizado ANAIKA" loading="lazy" />
          <span className="final-cta__caption">Diseñado por ti · Hecho por ANAIKA</span>
        </Reveal>
      </div>
    </section>
  )
}

export function HomePage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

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

  const featured = useMemo(() => products.filter((product) => product.featured).slice(0, 4), [products])
  const newProducts = useMemo(
    () => [...products].filter((product) => product.isNew).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 3),
    [products],
  )
  const bestsellers = useMemo(() => products.filter((product) => product.bestseller).slice(0, 4), [products])

  return (
    <>
      <Seo
        title="Ropa personalizada que cuenta tu historia"
        description="Diseña suéteres y hoodies personalizados con imágenes, textos y colores. Editor online, producción a pedido y envíos a toda Colombia."
        image="/images/editorial/hero.jpg"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Store',
          name: 'ANAIKA',
          slogan: 'Custom Design',
          image: '/images/editorial/hero.jpg',
          description: 'Tienda de ropa personalizada con editor de diseños en línea.',
        }}
      />
      <Hero />
      <FeaturedSection products={featured} loading={loading} error={error} onRetry={load} />
      <CustomizeBanner />
      <HowItWorks />
      <NewArrivals products={newProducts} />
      <Bestsellers products={bestsellers} />
      <Editorial />
      <Testimonials />
      <FinalCta />
    </>
  )
}

function FeaturedSection({
  products,
  loading,
  error,
  onRetry,
}: {
  products: Product[]
  loading: boolean
  error: string
  onRetry: () => void
}) {
  if (error) {
    return (
      <section className="section">
        <div className="container">
          <ErrorState text={error} onRetry={onRetry} />
        </div>
      </section>
    )
  }
  if (loading) {
    return (
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">SELECCIÓN ANAIKA</span>
              <h2>
                Piezas que empiezan <em>por ti.</em>
              </h2>
            </div>
          </div>
          <ProductGridSkeleton />
        </div>
      </section>
    )
  }
  return <Featured products={products} />
}
