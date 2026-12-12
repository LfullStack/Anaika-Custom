import { Link } from 'react-router-dom'
import { ArrowRight, Sparkles } from 'lucide-react'
import { Seo } from '../components/ui/Seo'

export function NotFoundPage() {
  return (
    <div className="page not-found">
      <Seo title="Página no encontrada" description="La página que buscas no existe." noIndex />
      <div className="container not-found__inner">
        <span className="not-found__code">404</span>
        <span className="eyebrow">PÁGINA NO ENCONTRADA</span>
        <h1>
          Esta página se perdió <em>en el camino.</em>
        </h1>
        <p>Puede que el enlace haya cambiado o que la prenda ya no esté disponible. Te llevamos de vuelta.</p>
        <div className="not-found__actions">
          <Link to="/" className="btn btn--primary">
            Volver al inicio <ArrowRight size={16} />
          </Link>
          <Link to="/tienda" className="btn btn--outline">
            Ver la colección
          </Link>
          <Link to="/personalizar" className="btn btn--ghost">
            <Sparkles size={15} /> Personaliza algo
          </Link>
        </div>
      </div>
    </div>
  )
}
