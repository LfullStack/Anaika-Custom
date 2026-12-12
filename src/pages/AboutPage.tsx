import { Link } from 'react-router-dom'
import { ArrowRight, Asterisk, Heart, Scissors, Sparkles } from 'lucide-react'
import { values } from '../data/site'
import { Seo } from '../components/ui/Seo'
import { Reveal } from '../components/ui/Reveal'
import { Breadcrumbs } from '../components/ui/Breadcrumbs'

export function AboutPage() {
  return (
    <div className="page about-page">
      <Seo
        title="Nosotros"
        description="ANAIKA es un estudio de ropa personalizada en Cartagena, liderado por Anais Graterol Castillo: prendas de punto premium que se convierten en lienzos para tu historia."
      />
      <div className="container">
        <Breadcrumbs items={[{ label: 'Inicio', to: '/' }, { label: 'Nosotros' }]} />
      </div>

      <section className="about-hero">
        <div className="container about-hero__grid">
          <div className="about-hero__copy">
            <span className="eyebrow">EL ESTUDIO</span>
            <h1>
              Ropa que dice <em>algo.</em>
            </h1>
            <p>
              ANAIKA nace de una idea sencilla: la ropa que usamos todos los días puede contar algo. Un recuerdo, una
              frase, una imagen que solo tú entiendes. Es un proyecto liderado por Anais Graterol Castillo desde
              Cartagena (Bolívar), con prendas base de calidad y un editor para que las conviertas en tuyas.
            </p>
            <div className="about-hero__meta">
              <div>
                <strong>Cartagena</strong>
                <span>Nuestro atelier</span>
              </div>
              <div>
                <strong>A pedido</strong>
                <span>Sin sobreproducción</span>
              </div>
              <div>
                <strong>Premium</strong>
                <span>Tejidos seleccionados</span>
              </div>
            </div>
          </div>
          <div className="about-hero__media">
            <img
              src="/images/brand/anais-graterol.jpg"
              alt="Anais Graterol Castillo, fundadora de ANAIKA"
            />
            <div className="about-hero__stamp">
              <Asterisk size={20} />
              <span>HECHO EN COLOMBIA</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section about-story">
        <div className="container about-story__grid">
          <Reveal className="about-story__media">
            <img
              src="/images/editorial/packaging.jpg"
              alt="Prendas ANAIKA empacadas con papel de seda"
              loading="lazy"
            />
            <img
              src="/images/editorial/hero-secondary.jpg"
              alt="Detalle de punto texturizado ANAIKA"
              loading="lazy"
              className="about-story__secondary"
            />
          </Reveal>
          <div className="about-story__content">
            <Reveal>
              <span className="eyebrow">POR QUÉ EXISTIMOS</span>
              <h2>
                El diseño no debería ser <em>exclusivo.</em>
              </h2>
            </Reveal>
            <Reveal delay={80}>
              <p>
                Durante mucho tiempo, personalizar una prenda significaba esperar semanas, pagar de más o conformarse
                con lo que alguien más diseñó. Nosotros quisimos cambiar eso: un proceso claro, un editor que puedes
                usar desde el celular y una producción honesta, pieza por pieza.
              </p>
              <p>
                No hacemos colecciones gigantes ni producimos de más. Elegimos pocas bases, las probamos, las mejoramos
                y las dejamos listas para que tú pongas la historia.
              </p>
            </Reveal>
            <Reveal className="about-signature" delay={140}>
              <span>ANAIS GRATEROL</span>
              <em>Fundadora</em>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section about-values">
        <div className="container">
          <Reveal className="section-head section-head--center">
            <div>
              <span className="eyebrow">LO QUE NOS IMPORTA</span>
              <h2>
                Tres ideas que <em>nos guían.</em>
              </h2>
            </div>
          </Reveal>
          <div className="values-grid">
            {values.map((value, index) => (
              <Reveal className="value-card" delay={index * 90} key={value.title}>
                <span className="value-card__number">0{index + 1}</span>
                <span className="value-card__icon">
                  {index === 0 ? <Heart size={20} /> : index === 1 ? <Sparkles size={20} /> : <Scissors size={20} />}
                </span>
                <h3>{value.title}</h3>
                <p>{value.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section about-process">
        <div className="container about-process__grid">
          <div>
            <Reveal>
              <span className="eyebrow eyebrow--light">CÓMO TRABAJAMOS</span>
              <h2>
                Menos prisa.
                <br />
                <em>Más intención.</em>
              </h2>
            </Reveal>
            <Reveal delay={80}>
              <p>
                Cada pedido entra a nuestro taller, se revisa contigo y se produce después de la confirmación. No hay
                bodegas llenas de prendas esperando: hay un equipo pequeño haciendo lo que pidió una persona.
              </p>
              <Link to="/personalizar" className="btn btn--light">
                Crear mi diseño <ArrowRight size={16} />
              </Link>
            </Reveal>
          </div>
          <div className="about-process__steps">
            {[
              ['01', 'Diseñas', 'Eliges prenda, talla, color y creas tu diseño en el editor.'],
              ['02', 'Revisamos', 'Confirmamos contigo cada detalle por WhatsApp antes de producir.'],
              ['03', 'Producimos', 'Tu prenda se personaliza a mano, una pieza a la vez.'],
              ['04', 'Enviamos', 'Empacamos con cuidado y te compartimos la guía de envío.'],
            ].map(([number, title, text], index) => (
              <Reveal className="process-row" delay={index * 70} key={number}>
                <span>{number}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="final-cta final-cta--simple">
        <div className="container final-cta__inner">
          <Reveal className="final-cta__copy">
            <span className="eyebrow eyebrow--light">HABLEMOS</span>
            <h2>
              Tu historia merece
              <br />
              <em>una prenda.</em>
            </h2>
            <p>Cuéntanos qué quieres crear. Te ayudamos a que quede exactamente como lo imaginas.</p>
            <div className="final-cta__actions">
              <Link to="/personalizar" className="btn btn--primary btn--large">
                Personaliza tu suéter <ArrowRight size={17} />
              </Link>
              <Link to="/contacto" className="btn btn--outline-light btn--large">
                Escríbenos
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  )
}
