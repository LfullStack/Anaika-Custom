import { Link } from 'react-router-dom'
import { ArrowRight, Clock, MapPin, MessageCircle, Package, Truck } from 'lucide-react'
import { useSettings } from '../context/SettingsContext'
import { formatCOP } from '../lib/format'
import { Seo } from '../components/ui/Seo'
import { Breadcrumbs } from '../components/ui/Breadcrumbs'

export function ShippingPage() {
  const { settings } = useSettings()

  return (
    <div className="page legal-page">
      <Seo
        title="Envíos"
        description="Conoce los tiempos, costos y cobertura de envíos ANAIKA en Colombia."
      />
      <div className="container">
        <Breadcrumbs items={[{ label: 'Inicio', to: '/' }, { label: 'Envíos' }]} />
        <header className="page-head legal-head">
          <div>
            <span className="eyebrow">POLÍTICA DE ENVÍOS</span>
            <h1>
              De nuestro atelier <em>a tu clóset.</em>
            </h1>
          </div>
          <p>Producimos a pedido y enviamos a toda Colombia. Aquí encuentras todo lo que necesitas saber.</p>
        </header>

        <div className="legal-layout">
          <article className="legal-body">
            <section>
              <h2>Cobertura</h2>
              <p>
                Enviamos a toda Colombia a través de transportadoras aliadas. También puedes recoger tu pedido en
                nuestro atelier en {settings.city} con cita previa.
              </p>
            </section>

            <section>
              <h2>Tiempos de producción y entrega</h2>
              <p>
                Todas las prendas personalizadas se producen después de confirmar tu pedido. El tiempo total se compone
                de dos etapas:
              </p>
              <div className="info-table">
                <div>
                  <span>Producción</span>
                  <strong>5 a 8 días hábiles</strong>
                </div>
                <div>
                  <span>Transporte</span>
                  <strong>2 a 5 días hábiles</strong>
                </div>
                <div>
                  <span>Tiempo total estimado</span>
                  <strong>7 a 13 días hábiles</strong>
                </div>
              </div>
              <p className="muted">
                En temporadas altas o pedidos especiales el tiempo puede variar. Te mantenemos informada por WhatsApp.
              </p>
            </section>

            <section>
              <h2>Costos de envío</h2>
              <p>
                El costo del envío se calcula según tu ciudad y se muestra en el checkout. En compras desde{' '}
                {formatCOP(settings.freeShippingThreshold)} el envío es gratis.
              </p>
              <div className="info-table">
                <div>
                  <span>Envío estándar</span>
                  <strong>{formatCOP(settings.shippingCost)}</strong>
                </div>
                <div>
                  <span>Envío gratis</span>
                  <strong>Desde {formatCOP(settings.freeShippingThreshold)}</strong>
                </div>
                <div>
                  <span>Recogida en atelier</span>
                  <strong>Gratis</strong>
                </div>
              </div>
            </section>

            <section>
              <h2>Seguimiento</h2>
              <p>
                Cuando tu pedido sale del atelier te compartimos el número de guía por WhatsApp. Si no recibes
                actualizaciones en el tiempo estimado, escríbenos y lo revisamos.
              </p>
            </section>

            <section>
              <h2>Empaque</h2>
              <p>
                Cada prenda se empaca con papel de seda y protección para que llegue en perfecto estado. Si es un
                regalo, déjanos una nota en el checkout y le damos un detalle especial.
              </p>
            </section>

            <section>
              <h2>Direcciones y entregas</h2>
              <p>
                Verifica que tu dirección y teléfono sean correctos al confirmar el pedido. Si la transportadora no
                puede entregar por datos erróneos, el envío puede generar un costo adicional.
              </p>
            </section>
          </article>

          <aside className="legal-aside">
            <span className="eyebrow">EN RESUMEN</span>
            <ul>
              <li>
                <Truck size={17} /> Envíos a toda Colombia
              </li>
              <li>
                <Clock size={17} /> 7 a 13 días hábiles
              </li>
              <li>
                <Package size={17} /> Gratis desde {formatCOP(settings.freeShippingThreshold)}
              </li>
              <li>
                <MapPin size={17} /> Recogida en {settings.city}
              </li>
            </ul>
            <a
              href={`https://wa.me/${settings.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="btn btn--dark btn--full"
            >
              <MessageCircle size={16} /> Preguntar por mi envío
            </a>
            <Link to="/cambios" className="text-link">
              Cambios y devoluciones <ArrowRight size={14} />
            </Link>
          </aside>
        </div>
      </div>
    </div>
  )
}
