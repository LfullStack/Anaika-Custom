import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, LoaderCircle } from 'lucide-react'

export function Loader({ label = 'Cargando' }: { label?: string }) {
  return (
    <div className="loader" role="status" aria-live="polite">
      <LoaderCircle size={22} className="spin" />
      <span>{label}</span>
    </div>
  )
}

export function EmptyState({
  icon,
  title,
  text,
  ctaLabel,
  ctaTo,
  children,
}: {
  icon?: ReactNode
  title: string
  text: string
  ctaLabel?: string
  ctaTo?: string
  children?: ReactNode
}) {
  return (
    <div className="empty-state">
      {icon ? <div className="empty-state__icon">{icon}</div> : null}
      <h2>{title}</h2>
      <p>{text}</p>
      {ctaLabel && ctaTo ? (
        <Link to={ctaTo} className="btn btn--primary">
          {ctaLabel} <ArrowRight size={16} />
        </Link>
      ) : null}
      {children}
    </div>
  )
}

export function ErrorState({
  title = 'Algo no salió como esperábamos',
  text,
  onRetry,
}: {
  title?: string
  text: string
  onRetry?: () => void
}) {
  return (
    <div className="empty-state empty-state--error" role="alert">
      <span className="eyebrow">ERROR</span>
      <h2>{title}</h2>
      <p>{text}</p>
      {onRetry ? (
        <button type="button" className="btn btn--outline" onClick={onRetry}>
          Intentar de nuevo
        </button>
      ) : null}
    </div>
  )
}
