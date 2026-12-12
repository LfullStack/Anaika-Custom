import { useCallback, useEffect, useState } from 'react'
import { Check, LoaderCircle, Save, ShieldCheck } from 'lucide-react'
import type { StoreSettings } from '../../types'
import { api } from '../../lib/api'
import { useSettings } from '../../context/SettingsContext'
import { useToast } from '../../context/ToastContext'
import { ErrorState, Loader } from '../../components/ui/Feedback'

export function AdminSettingsPage() {
  const { toast } = useToast()
  const { refresh } = useSettings()
  const [settings, setSettings] = useState<StoreSettings | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await api.adminSettings()
      setSettings(result.settings)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No pudimos cargar la configuración.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const update = (patch: Partial<StoreSettings>) => setSettings((current) => (current ? { ...current, ...patch } : current))

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!settings) return
    setSaving(true)
    try {
      const result = await api.adminUpdateSettings(settings)
      setSettings(result.settings)
      await refresh()
      toast('Configuración guardada. La tienda ya la refleja.')
    } catch (err) {
      toast(err instanceof Error ? err.message : 'No pudimos guardar la configuración.', 'error')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Loader label="Cargando configuración…" />
  if (error || !settings) return <ErrorState text={error || 'Sin configuración disponible.'} onRetry={load} />

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <span className="eyebrow">CONFIGURACIÓN</span>
          <h2>Ajustes de la tienda</h2>
          <p>Datos de contacto, envío y mensajes que ve la clienta en todo el sitio.</p>
        </div>
      </div>

      <form className="settings-layout" onSubmit={submit}>
        <div className="settings-main">
          <section className="admin-card settings-card">
            <div className="admin-card__head">
              <div>
                <h3>Contacto y redes</h3>
                <p>Se muestran en el footer, checkout y botones de WhatsApp.</p>
              </div>
            </div>
            <div className="admin-form__grid">
              <label className="field">
                <span>WhatsApp (con indicativo, solo números) *</span>
                <input
                  value={settings.whatsapp}
                  onChange={(event) => update({ whatsapp: event.target.value.replace(/\D/g, '') })}
                  placeholder="573332734506"
                  required
                />
              </label>
              <label className="field">
                <span>Correo de contacto *</span>
                <input type="email" value={settings.email} onChange={(event) => update({ email: event.target.value })} required />
              </label>
              <label className="field">
                <span>Instagram</span>
                <input value={settings.instagram} onChange={(event) => update({ instagram: event.target.value })} />
              </label>
              <label className="field">
                <span>TikTok</span>
                <input value={settings.tiktok} onChange={(event) => update({ tiktok: event.target.value })} />
              </label>
              <label className="field">
                <span>Ciudad</span>
                <input value={settings.city} onChange={(event) => update({ city: event.target.value })} />
              </label>
              <label className="field">
                <span>Dirección del atelier</span>
                <input value={settings.address} onChange={(event) => update({ address: event.target.value })} />
              </label>
            </div>
          </section>

          <section className="admin-card settings-card">
            <div className="admin-card__head">
              <div>
                <h3>Envíos</h3>
                <p>El costo y el umbral de envío gratis se usan en el carrito y el checkout.</p>
              </div>
            </div>
            <div className="admin-form__grid">
              <label className="field">
                <span>Costo de envío (COP) *</span>
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={settings.shippingCost}
                  onChange={(event) => update({ shippingCost: Number(event.target.value) })}
                  required
                />
              </label>
              <label className="field">
                <span>Envío gratis desde (COP) *</span>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={settings.freeShippingThreshold}
                  onChange={(event) => update({ freeShippingThreshold: Number(event.target.value) })}
                  required
                />
              </label>
            </div>
          </section>

          <section className="admin-card settings-card">
            <div className="admin-card__head">
              <div>
                <h3>Mensaje de anuncio</h3>
                <p>La franja superior de la tienda.</p>
              </div>
            </div>
            <label className="field">
              <span>Texto</span>
              <input
                value={settings.announcement}
                maxLength={200}
                onChange={(event) => update({ announcement: event.target.value })}
              />
            </label>
          </section>

          <button type="submit" className="btn btn--primary" disabled={saving}>
            {saving ? (
              <>
                <LoaderCircle size={16} className="spin" /> Guardando…
              </>
            ) : (
              <>
                <Save size={16} /> Guardar configuración
              </>
            )}
          </button>
        </div>

        <aside className="settings-aside">
          <div className="admin-card settings-info">
            <h3>
              <ShieldCheck size={17} /> Seguridad
            </h3>
            <p>
              Las credenciales del panel administrativo no se editan aquí. Se configuran en las variables de entorno{' '}
              <code>ADMIN_EMAIL</code>, <code>ADMIN_PASSWORD</code> y <code>AUTH_SECRET</code> del servidor.
            </p>
            <p>Cambia las credenciales por defecto antes de publicar la tienda.</p>
          </div>

          <div className="admin-card settings-info">
            <h3>
              <Check size={17} /> Pagos
            </h3>
            <p>
              La tienda funciona hoy con confirmación por WhatsApp y métodos manuales. La arquitectura está preparada
              para conectar una pasarela mediante <code>PAYMENT_PROVIDER</code> y <code>server/payments.js</code>.
            </p>
            <span className="status-pill is-confirmed">Pasarela: no configurada</span>
          </div>

          <div className="admin-card settings-info">
            <h3>Archivos y datos</h3>
            <p>Los productos, pedidos y mensajes se guardan en el servidor, no en el navegador.</p>
            <p>
              Las imágenes subidas se almacenan en <code>server/uploads</code> y se validan por tipo y tamaño (máx. 8
              MB).
            </p>
          </div>
        </aside>
      </form>
    </div>
  )
}
