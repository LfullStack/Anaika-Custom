import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, MessageCircle, Search } from 'lucide-react'
import { faqs } from '../data/site'
import { useSettings } from '../context/SettingsContext'
import { Seo } from '../components/ui/Seo'
import { Breadcrumbs } from '../components/ui/Breadcrumbs'
import { Accordion } from '../components/ui/Accordion'

export function FaqPage() {
  const { settings } = useSettings()
  const [term, setTerm] = useState('')

  const filtered = useMemo(() => {
    const needle = term.trim().toLowerCase()
    if (!needle) return faqs
    return faqs.filter((faq) => `${faq.question} ${faq.answer}`.toLowerCase().includes(needle))
  }, [term])

  return (
    <div className="page faq-page">
      <Seo
        title="Preguntas frecuentes"
        description="Todo sobre personalización, tallas, envíos, pagos y cambios en ANAIKA."
      />
      <div className="container">
        <Breadcrumbs items={[{ label: 'Inicio', to: '/' }, { label: 'Preguntas frecuentes' }]} />
        <header className="page-head">
          <div>
            <span className="eyebrow">AYUDA</span>
            <h1>
              Preguntas <em>frecuentes.</em>
            </h1>
          </div>
          <p>Lo que más nos preguntan sobre las prendas, el editor y los pedidos. Si no encuentras tu respuesta, escríbenos.</p>
        </header>

        <div className="faq-layout">
          <div className="faq-main">
            <label className="faq-search">
              <Search size={17} aria-hidden="true" />
              <input
                type="search"
                value={term}
                onChange={(event) => setTerm(event.target.value)}
                placeholder="Buscar una pregunta…"
                aria-label="Buscar en preguntas frecuentes"
              />
            </label>
            {filtered.length ? (
              <Accordion
                items={filtered.map((faq) => ({
                  question: faq.question,
                  answer: <p>{faq.answer}</p>,
                }))}
                defaultOpen={0}
              />
            ) : (
              <div className="empty-state">
                <h2>No encontramos esa pregunta.</h2>
                <p>Prueba con otra palabra o escríbenos directamente por WhatsApp.</p>
                <button type="button" className="btn btn--outline" onClick={() => setTerm('')}>
                  Ver todas
                </button>
              </div>
            )}
          </div>

          <aside className="faq-aside">
            <span className="eyebrow eyebrow--light">SIGUE CON NOSOTROS</span>
            <h2>
              ¿No encontraste <em>tu respuesta?</em>
            </h2>
            <p>
              Escríbenos por WhatsApp y una persona del equipo te responde. También puedes revisar envíos y cambios.
            </p>
            <a
              href={`https://wa.me/${settings.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="btn btn--light btn--full"
            >
              <MessageCircle size={16} /> Hablar por WhatsApp
            </a>
            <div className="faq-aside__links">
              <Link to="/envios">
                Envíos y tiempos <ArrowRight size={14} />
              </Link>
              <Link to="/cambios">
                Cambios y devoluciones <ArrowRight size={14} />
              </Link>
              <Link to="/contacto">
                Formulario de contacto <ArrowRight size={14} />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
