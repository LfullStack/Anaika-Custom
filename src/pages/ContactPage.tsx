import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Clock, Mail, MapPin, MessageCircle, Send } from 'lucide-react'
import { useSettings } from '../context/SettingsContext'
import { useToast } from '../context/ToastContext'
import { api } from '../lib/api'
import { isValidEmail } from '../lib/validation'
import { Seo } from '../components/ui/Seo'
import { Breadcrumbs } from '../components/ui/Breadcrumbs'
import { LoaderCircle } from 'lucide-react'

export function ContactPage() {
  const { settings } = useSettings()
  const { toast } = useToast()
  const [values, setValues] = useState({ name: '', email: '', message: '' })
  const [errors, setErrors] = useState<Partial<Record<keyof typeof values, string>>>({})
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    const next: Partial<Record<keyof typeof values, string>> = {}
    if (values.name.trim().length < 2) next.name = 'Escribe tu nombre.'
    if (!isValidEmail(values.email)) next.email = 'Ingresa un correo válido.'
    if (values.message.trim().length < 5) next.message = 'Cuéntanos un poco más.'
    setErrors(next)
    if (Object.keys(next).length) return

    setSending(true)
    try {
      const result = await api.contact({
        name: values.name.trim(),
        email: values.email.trim(),
        message: values.message.trim(),
      })
      toast(result.message)
      setSent(true)
      setValues({ name: '', email: '', message: '' })
    } catch (error) {
      toast(error instanceof Error ? error.message : 'No pudimos enviar tu mensaje.', 'error')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="page contact-page">
      <Seo
        title="Contacto"
        description="Escríbenos para personalizar tu prenda, resolver dudas sobre tu pedido o coordinar una creación especial."
      />
      <div className="container">
        <Breadcrumbs items={[{ label: 'Inicio', to: '/' }, { label: 'Contacto' }]} />
        <header className="page-head">
          <div>
            <span className="eyebrow">HABLEMOS</span>
            <h1>
              Estamos <em>aquí.</em>
            </h1>
          </div>
          <p>¿Tienes una idea, una duda o un pedido en camino? Escríbenos y te respondemos lo antes posible.</p>
        </header>

        <div className="contact-grid">
          <div className="contact-info">
            <a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noreferrer" className="contact-card contact-card--primary">
              <span className="contact-card__icon">
                <MessageCircle size={22} />
              </span>
              <div>
                <span>WhatsApp</span>
                <strong>Escríbenos ahora</strong>
                <p>La forma más rápida de resolver dudas y coordinar tu pedido.</p>
              </div>
            </a>
            <div className="contact-card">
              <span className="contact-card__icon">
                <Mail size={22} />
              </span>
              <div>
                <span>Correo</span>
                <a href={`mailto:${settings.email}`}>{settings.email}</a>
                <p>Para temas de pedidos, prensa o colaboraciones.</p>
              </div>
            </div>
            <div className="contact-card">
              <span className="contact-card__icon">
                <MapPin size={22} />
              </span>
              <div>
                <span>Atelier</span>
                <strong>{settings.address}</strong>
                <p>Visitas con cita previa.</p>
              </div>
            </div>
            <div className="contact-card">
              <span className="contact-card__icon">
                <Clock size={22} />
              </span>
              <div>
                <span>Horario</span>
                <strong>Lunes a viernes</strong>
                <p>9:00 a.m. – 6:00 p.m. (GMT-5)</p>
              </div>
            </div>
          </div>

          <div className="contact-form-wrap">
            {sent ? (
              <div className="contact-success">
                <span className="confirmation-icon">
                  <Send size={26} />
                </span>
                <h2>Mensaje enviado.</h2>
                <p>Gracias por escribirnos. Te responderemos al correo que nos dejaste.</p>
                <button type="button" className="btn btn--outline" onClick={() => setSent(false)}>
                  Enviar otro mensaje
                </button>
                <Link to="/tienda" className="text-link">
                  Mientras tanto, explora la colección
                </Link>
              </div>
            ) : (
              <form className="contact-form" onSubmit={submit} noValidate>
                <h2>Cuéntanos qué necesitas</h2>
                <label className={`field ${errors.name ? 'has-error' : ''}`}>
                  <span>Nombre *</span>
                  <input
                    type="text"
                    value={values.name}
                    onChange={(event) => setValues({ ...values, name: event.target.value })}
                    autoComplete="name"
                    placeholder="Tu nombre"
                    aria-invalid={Boolean(errors.name)}
                  />
                  {errors.name ? <em className="field-error">{errors.name}</em> : null}
                </label>
                <label className={`field ${errors.email ? 'has-error' : ''}`}>
                  <span>Correo electrónico *</span>
                  <input
                    type="email"
                    value={values.email}
                    onChange={(event) => setValues({ ...values, email: event.target.value })}
                    autoComplete="email"
                    placeholder="tu@correo.com"
                    aria-invalid={Boolean(errors.email)}
                  />
                  {errors.email ? <em className="field-error">{errors.email}</em> : null}
                </label>
                <label className={`field ${errors.message ? 'has-error' : ''}`}>
                  <span>Mensaje *</span>
                  <textarea
                    value={values.message}
                    onChange={(event) => setValues({ ...values, message: event.target.value })}
                    rows={5}
                    maxLength={1500}
                    placeholder="Cuéntanos sobre tu idea, tu pedido o lo que quieras preguntarnos."
                    aria-invalid={Boolean(errors.message)}
                  />
                  {errors.message ? <em className="field-error">{errors.message}</em> : null}
                </label>
                <button type="submit" className="btn btn--primary btn--full" disabled={sending}>
                  {sending ? (
                    <>
                      <LoaderCircle size={16} className="spin" /> Enviando…
                    </>
                  ) : (
                    <>
                      Enviar mensaje <Send size={16} />
                    </>
                  )}
                </button>
                <p className="contact-legal">
                  Usaremos tus datos solo para responderte. Revisa nuestra política en{' '}
                  <Link to="/cambios">cambios y devoluciones</Link>.
                </p>
              </form>
            )}
          </div>
        </div>

        <div className="contact-cta">
          <p>
            <strong>¿Prefieres diseñar de una vez?</strong> Abre el editor y crea tu prenda sin esperar.
          </p>
          <Link to="/personalizar" className="btn btn--dark">
            Abrir el personalizador
          </Link>
        </div>
      </div>
    </div>
  )
}
