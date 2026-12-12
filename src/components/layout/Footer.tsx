import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Instagram, Mail, MapPin, MessageCircle, Music2 } from 'lucide-react'
import { useSettings } from '../../context/SettingsContext'
import { useToast } from '../../context/ToastContext'
import { api } from '../../lib/api'
import { isValidEmail } from '../../lib/validation'

export function Footer() {
  const { settings } = useSettings()
  const { toast } = useToast()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [subscribed, setSubscribed] = useState(false)

  useEffect(() => {
    // La suscripción se reinicia al recargar; no se expone el estado en la tienda.
  }, [])

  const subscribe = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!isValidEmail(email)) {
      toast('Ingresa un correo válido.', 'error')
      return
    }
    setLoading(true)
    try {
      const result = await api.subscribe(email)
      toast(result.message)
      setSubscribed(true)
      setEmail('')
    } catch (error) {
      toast(error instanceof Error ? error.message : 'No pudimos completar la suscripción.', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <footer className="site-footer">
      <div className="newsletter-block">
        <div className="container newsletter-block__inner">
          <div>
            <span className="eyebrow eyebrow--light">NEWSLETTER</span>
            <h2>
              Historias nuevas, <em>primero tú.</em>
            </h2>
            <p>Nuevos diseños, ediciones limitadas y fechas de taller. Sin ruido.</p>
          </div>
          {subscribed ? (
            <div className="newsletter-success">
              <span>Ya estás dentro.</span>
              <p>Te escribiremos cuando haya algo que valga la pena contar.</p>
            </div>
          ) : (
            <form onSubmit={subscribe} className="newsletter-form">
              <label htmlFor="newsletter-email" className="sr-only">
                Correo electrónico
              </label>
              <input
                id="newsletter-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="tu@correo.com"
                autoComplete="email"
                required
              />
              <button type="submit" className="btn btn--dark" disabled={loading}>
                {loading ? 'Guardando…' : 'Quiero estar'} <ArrowRight size={16} />
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="container footer-main">
        <div className="footer-brand">
          <Link to="/" className="footer-brand__logo-link" aria-label="ANAIKA inicio">
            <img
              className="footer-brand__logo"
              src="/images/brand/logo-anaika.jpg"
              alt="ANAIKA Custom Design"
              width="966"
              height="640"
              loading="lazy"
              decoding="async"
            />
          </Link>
          <p>
            Estudio de ropa personalizada en Cartagena. Diseñamos contigo prendas que cuentan algo, una pieza a la vez.
          </p>
          <div className="footer-social">
            <a href={settings.instagram} target="_blank" rel="noreferrer" aria-label="Instagram de ANAIKA">
              <Instagram size={18} />
            </a>
            <a href={settings.tiktok} target="_blank" rel="noreferrer" aria-label="TikTok de ANAIKA">
              <Music2 size={18} />
            </a>
            <a
              href={`https://wa.me/${settings.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp de ANAIKA"
            >
              <MessageCircle size={18} />
            </a>
          </div>
        </div>

        <div className="footer-col">
          <h3>Tienda</h3>
          <Link to="/tienda">Toda la colección</Link>
          <Link to="/tienda?category=Su%C3%A9teres">Suéteres</Link>
          <Link to="/tienda?category=Hoodies">Hoodies</Link>
          <Link to="/tienda?category=Edici%C3%B3n%20limitada">Edición limitada</Link>
          <Link to="/personalizar">Personalizador</Link>
        </div>

        <div className="footer-col">
          <h3>Ayuda</h3>
          <Link to="/preguntas-frecuentes">Preguntas frecuentes</Link>
          <Link to="/envios">Envíos</Link>
          <Link to="/cambios">Cambios y devoluciones</Link>
          <Link to="/contacto">Contacto</Link>
          <Link to="/nosotros">Nosotros</Link>
        </div>

        <div className="footer-col footer-contact">
          <h3>Hablemos</h3>
          <a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noreferrer">
            <MessageCircle size={16} /> WhatsApp
          </a>
          <a href={`mailto:${settings.email}`}>
            <Mail size={16} /> {settings.email}
          </a>
          <p>
            <MapPin size={16} /> {settings.address}
          </p>
          <span>Lun – Vie · 9:00 a 18:00</span>
        </div>
      </div>

      <div className="container footer-bottom">
        <p>© {new Date().getFullYear()} ANAIKA · Custom Design. Todos los derechos reservados.</p>
        <div className="footer-policies">
          <Link to="/envios">Política de envío</Link>
          <Link to="/cambios">Cambios y devoluciones</Link>
          <Link to="/admin/login" className="admin-link">
            Administración
          </Link>
        </div>
        <span className="footer-payments">Pedidos por WhatsApp · Transferencia · Contraentrega</span>
      </div>
    </footer>
  )
}
