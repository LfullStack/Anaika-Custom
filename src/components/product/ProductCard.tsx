import { Link } from 'react-router-dom'
import { ArrowUpRight, Sparkles } from 'lucide-react'
import type { Product } from '../../types'
import { formatCOP } from '../../lib/format'

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const soldOut = product.stock <= 0
  return (
    <article className={`product-card ${soldOut ? 'is-sold-out' : ''}`} style={{ animationDelay: `${index * 60}ms` }}>
      <Link className="product-card__media" to={`/producto/${product.slug}`} aria-label={`Ver ${product.name}`}>
        <img
          src={product.images[0]}
          alt={`${product.name} ANAIKA`}
          loading={index < 4 ? 'eager' : 'lazy'}
          decoding="async"
        />
        {product.images[1] ? (
          <img
            className="product-card__image-alt"
            src={product.images[1]}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
          />
        ) : null}
        <div className="product-card__badges">
          {product.badge ? <span className="badge">{product.badge}</span> : null}
          {product.compareAtPrice ? <span className="badge badge--sale">Oferta</span> : null}
          {soldOut ? <span className="badge badge--muted">Agotado</span> : null}
        </div>
        <span className="product-card__view" aria-hidden="true">
          Ver prenda <ArrowUpRight size={15} />
        </span>
      </Link>

      <div className="product-card__body">
        <div className="product-card__topline">
          <span>{product.category}</span>
          <div className="product-card__colors" aria-label="Colores disponibles">
            {product.colors.slice(0, 4).map((color) => (
              <span
                key={color.name}
                className="color-dot"
                style={{ background: color.hex }}
                title={color.name}
              />
            ))}
            {product.colors.length > 4 ? <span className="color-more">+{product.colors.length - 4}</span> : null}
          </div>
        </div>
        <h3>
          <Link to={`/producto/${product.slug}`}>{product.name}</Link>
        </h3>
        <div className="product-card__bottom">
          <div className="product-card__price">
            <strong>{formatCOP(product.price)}</strong>
            {product.compareAtPrice ? <s>{formatCOP(product.compareAtPrice)}</s> : null}
          </div>
          {product.personalizable && !soldOut ? (
            <Link
              className="product-card__customize"
              to={`/personalizar?product=${product.slug}`}
              aria-label={`Personalizar ${product.name}`}
            >
              <Sparkles size={14} /> Personalizar
            </Link>
          ) : null}
        </div>
      </div>
    </article>
  )
}

export function ProductGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="product-grid" aria-hidden="true">
      {Array.from({ length: count }).map((_, index) => (
        <div className="product-skeleton" key={index}>
          <div className="skeleton skeleton--image" />
          <div className="skeleton skeleton--line" />
          <div className="skeleton skeleton--line skeleton--short" />
        </div>
      ))}
    </div>
  )
}
