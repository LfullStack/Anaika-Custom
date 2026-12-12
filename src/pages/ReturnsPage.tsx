import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, ClipboardCheck, MessageCircle, RefreshCw, ShieldAlert } from 'lucide-react'
import { useSettings } from '../context/SettingsContext'
import { Seo } from '../components/ui/Seo'
import { Breadcrumbs } from '../components/ui/Breadcrumbs'

export function ReturnsPage() {
  const { settings } = useSettings()

  return (
    <div className="page legal-page">
      <Seo
        title="Cambios y devoluciones"
        description="Política de cambios, devoluciones y garantías de las prendas personalizadas ANAIKA."
      />
      <div className="container">
        <Breadcrumbs items={[{ label: 'Inicio', to: '/' }, { label: 'Cambios y devoluciones' }]} />
        <header className="page-head legal-head">
          <div>
            <span className="eyebrow">CAMBIOS Y DEVOLUCIONES</span>
            <h1>
              Claridad <em>desde el inicio.</em>
            </h1>
          </div>
          <p>
            Cada prenda se produce a pedido. Por eso te contamos con transparencia cómo funcionan los cambios, las
            garantías y lo que cubre nuestro compromiso.
          </p>
        </header>

        <div className="legal-layout">
          <article className="legal-body">
            <section>
              <h2>Prendas personalizadas</h2>
              <p>
                Las prendas con diseño personalizado se producen exclusivamente para ti y no aceptan cambios ni
                devoluciones por diseño, talla o cambio de opinión. Antes de confirmar el pedido revisamos contigo el
                diseño y los detalles por WhatsApp.
              </p>
              <p className="muted">
                Si tienes dudas de talla, consúltanos antes de comprar. Te ayudamos a elegir con tus medidas.
              </p>
            </section>

            <section>
              <h2>Prendas sin personalización</h2>
              <p>
                Las prendas base sin personalización pueden cambiarse dentro de los 10 días calendario siguientes a la
                entrega, siempre que estén sin uso, sin lavar y con sus etiquetas originales. El envío del cambio corre
                por cuenta de la clienta.
              </p>
            </section>

            <section>
              <h2>Defectos de fabricación</h2>
              <p>
                Si tu pedido llega con un defecto de fabricación, un error en el diseño aprobado o una prenda distinta a
                la solicitada, escríbenos dentro de los 5 días siguientes a la entrega con fotos del producto. Lo
                revisamos y lo solucionamos sin costo: reparamos, reemplazamos o reembolsamos según el caso.
              </p>
              <div className="returns-callout">
                <ShieldAlert size={20} />
                <p>
                  No cubrimos desgaste por uso, lavado inadecuado, planchado directo sobre el diseño o cambios de talla
                  posteriores a la confirmación.
                </p>
              </div>
            </section>

            <section>
              <h2>Cómo iniciar un cambio o reclamo</h2>
              <ol className="returns-steps">
                <li>
                  <span>
                    <MessageCircle size={16} />
                  </span>
                  <div>
                    <strong>Escríbenos</strong>
                    <p>Envíanos tu número de pedido y cuéntanos qué ocurrió por WhatsApp o correo.</p>
                  </div>
                </li>
                <li>
                  <span>
                    <ClipboardCheck size={16} />
                  </span>
                  <div>
                    <strong>Revisamos tu caso</strong>
                    <p>Te pediremos fotos o información adicional para evaluar la situación.</p>
                  </div>
                </li>
                <li>
                  <span>
                    <RefreshCw size={16} />
                  </span>
                  <div>
                    <strong>Lo solucionamos</strong>
                    <p>Coordinamos la reparación, reposición o reembolso según corresponda.</p>
                  </div>
                </li>
              </ol>
            </section>

            <section>
              <h2>Reembolsos</h2>
              <p>
                Si aplica un reembolso, se realiza por el mismo medio de pago utilizado, dentro de los 10 días hábiles
                siguientes a la aprobación del caso. Te confirmamos cada paso por WhatsApp.
              </p>
            </section>

            <section>
              <h2>Contacto</h2>
              <p>
                Para cualquier solicitud escríbenos a <a href={`mailto:${settings.email}`}>{settings.email}</a> o por
                WhatsApp. Respondemos de lunes a viernes, de 9:00 a.m. a 6:00 p.m.
              </p>
            </section>
          </article>

          <aside className="legal-aside legal-aside--check">
            <span className="eyebrow">NUESTRO COMPROMISO</span>
            <ul>
              <li>
                <CheckCircle2 size={17} /> Diseño revisado antes de producir
              </li>
              <li>
                <CheckCircle2 size={17} /> Soporte real por WhatsApp
              </li>
              <li>
                <CheckCircle2 size={17} /> Solución de defectos sin costo
              </li>
              <li>
                <CheckCircle2 size={17} /> Procesos claros y sin letra pequeña
              </li>
            </ul>
            <a
              href={`https://wa.me/${settings.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="btn btn--dark btn--full"
            >
              <MessageCircle size={16} /> Hablar con el equipo
            </a>
            <Link to="/envios" className="text-link">
              Ver política de envíos <ArrowRight size={14} />
            </Link>
          </aside>
        </div>
      </div>
    </div>
  )
}
