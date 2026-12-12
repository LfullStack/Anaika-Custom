import { Link } from 'react-router-dom'

export function Logo({ compact = false, to = '/' }: { compact?: boolean; to?: string }) {
  return (
    <Link className={`logo ${compact ? 'logo--compact' : ''}`} to={to} aria-label="ANAIKA inicio">
      <span className="logo__word">ANAIKA</span>
      <span className="logo__dot" aria-hidden="true" />
      {!compact ? <span className="logo__sub">CUSTOM DESIGN</span> : null}
    </Link>
  )
}
