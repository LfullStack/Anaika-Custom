import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, LoaderCircle, LockKeyhole } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { Logo } from '../../components/ui/Logo'
import { Seo } from '../../components/ui/Seo'

export function AdminLoginPage() {
  const { email, isReady, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [values, setValues] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const from = (location.state as { from?: string } | null)?.from || '/admin'

  useEffect(() => {
    if (isReady && email) navigate(from, { replace: true })
  }, [email, from, isReady, navigate])

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(values.email.trim(), values.password)
      navigate(from, { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No pudimos iniciar sesión.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="admin-login">
      <Seo title="Administración" description="Acceso al panel administrativo ANAIKA." noIndex />
      <div className="admin-login__brand">
        <Logo />
        <div className="admin-login__brand-copy">
          <span className="eyebrow eyebrow--light">PANEL ANAIKA</span>
          <h1>
            Tu tienda,
            <br />
            <em>bajo control.</em>
          </h1>
          <p>Productos, pedidos, diseños e inventario en un solo lugar.</p>
        </div>
        <img src="/images/editorial/atelier.jpg" alt="" aria-hidden="true" />
        <span className="admin-login__brand-foot">ANAIKA · Custom Design</span>
      </div>

      <div className="admin-login__panel">
        <div className="admin-login__form-wrap">
          <span className="admin-login__icon">
            <LockKeyhole size={22} />
          </span>
          <h2>Acceso administrativo</h2>
          <p>Ingresa con las credenciales del equipo ANAIKA.</p>
          <form onSubmit={submit} noValidate>
            <label className="field">
              <span>Correo</span>
              <input
                type="email"
                value={values.email}
                onChange={(event) => setValues({ ...values, email: event.target.value })}
                autoComplete="username"
                placeholder="admin@anaika.co"
                required
              />
            </label>
            <label className="field">
              <span>Contraseña</span>
              <input
                type="password"
                value={values.password}
                onChange={(event) => setValues({ ...values, password: event.target.value })}
                autoComplete="current-password"
                placeholder="••••••••"
                required
              />
            </label>
            {error ? (
              <div className="form-alert" role="alert">
                {error}
              </div>
            ) : null}
            <button type="submit" className="btn btn--primary btn--full" disabled={loading}>
              {loading ? (
                <>
                  <LoaderCircle size={16} className="spin" /> Ingresando…
                </>
              ) : (
                <>
                  Entrar al panel <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>
          <div className="admin-login__links">
            <Link to="/">
              <ArrowLeft size={14} /> Volver a la tienda
            </Link>
          </div>
          <p className="admin-login__note">
            El acceso está restringido al equipo. Las credenciales se configuran en las variables de entorno del
            servidor.
          </p>
        </div>
      </div>
    </div>
  )
}
