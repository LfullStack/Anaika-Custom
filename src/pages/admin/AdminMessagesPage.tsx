import { useCallback, useEffect, useMemo, useState } from 'react'
import { Check, Mail, MessageSquare, Search, Users } from 'lucide-react'
import type { ContactMessage } from '../../types'
import { api } from '../../lib/api'
import { formatDateTime } from '../../lib/format'
import { useToast } from '../../context/ToastContext'
import { ErrorState, Loader } from '../../components/ui/Feedback'

type Tab = 'mensajes' | 'suscriptoras'

export function AdminMessagesPage() {
  const { toast } = useToast()
  const [tab, setTab] = useState<Tab>('mensajes')
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [subscribers, setSubscribers] = useState<{ email: string; createdAt: string }[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [copied, setCopied] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await api.adminMessages()
      setMessages(result.messages)
      setSubscribers(result.subscribers)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No pudimos cargar los mensajes.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const filteredMessages = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return messages
    return messages.filter((message) => `${message.name} ${message.email} ${message.message}`.toLowerCase().includes(term))
  }, [messages, search])

  const filteredSubscribers = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return subscribers
    return subscribers.filter((subscriber) => subscriber.email.toLowerCase().includes(term))
  }, [subscribers, search])

  const copy = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(email)
      toast('Correo copiado.')
      window.setTimeout(() => setCopied(null), 1800)
    } catch {
      toast('No pudimos copiar el correo.', 'error')
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <span className="eyebrow">COMUNICACIÓN</span>
          <h2>Mensajes</h2>
          <p>Mensajes del formulario de contacto y suscriptoras del newsletter.</p>
        </div>
        <span className="admin-count">
          {messages.length} mensajes · {subscribers.length} suscriptoras
        </span>
      </div>

      <div className="admin-tabs" role="tablist" aria-label="Mensajes y suscriptoras">
        <button type="button" role="tab" aria-selected={tab === 'mensajes'} className={tab === 'mensajes' ? 'is-active' : ''} onClick={() => setTab('mensajes')}>
          <MessageSquare size={15} /> Mensajes <span>{messages.length}</span>
        </button>
        <button type="button" role="tab" aria-selected={tab === 'suscriptoras'} className={tab === 'suscriptoras' ? 'is-active' : ''} onClick={() => setTab('suscriptoras')}>
          <Users size={15} /> Suscriptoras <span>{subscribers.length}</span>
        </button>
      </div>

      <div className="admin-toolbar">
        <label className="admin-search">
          <Search size={16} />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={tab === 'mensajes' ? 'Buscar mensaje…' : 'Buscar correo…'}
            aria-label="Buscar"
          />
        </label>
        <span className="admin-count">{tab === 'mensajes' ? filteredMessages.length : filteredSubscribers.length} resultados</span>
      </div>

      {loading ? (
        <Loader label="Cargando mensajes…" />
      ) : error ? (
        <ErrorState text={error} onRetry={load} />
      ) : tab === 'mensajes' ? (
        filteredMessages.length ? (
          <div className="message-grid">
            {filteredMessages.map((message) => (
              <article className={`message-card ${message.read ? '' : 'is-unread'}`} key={message.id}>
                <div className="message-card__head">
                  <div>
                    <span className="message-card__avatar">{message.name.charAt(0).toUpperCase()}</span>
                    <div>
                      <strong>{message.name}</strong>
                      <span>{message.email}</span>
                    </div>
                  </div>
                  <span>{formatDateTime(message.createdAt)}</span>
                </div>
                <p>{message.message}</p>
                <div className="message-card__actions">
                  <a href={`mailto:${message.email}`} className="chip">
                    <Mail size={13} /> Responder
                  </a>
                  <button type="button" className="chip" onClick={() => copy(message.email)}>
                    {copied === message.email ? <Check size={13} /> : <Mail size={13} />}
                    {copied === message.email ? 'Copiado' : 'Copiar correo'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="admin-card admin-empty">
            <MessageSquare size={22} />
            <p>No hay mensajes con esos filtros.</p>
          </div>
        )
      ) : filteredSubscribers.length ? (
        <div className="admin-card admin-table-card">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Correo</th>
                  <th>Fecha de suscripción</th>
                  <th aria-label="Acciones" />
                </tr>
              </thead>
              <tbody>
                {filteredSubscribers.map((subscriber) => (
                  <tr key={subscriber.email}>
                    <td>
                      <strong>{subscriber.email}</strong>
                    </td>
                    <td>{formatDateTime(subscriber.createdAt)}</td>
                    <td>
                      <button type="button" className="chip" onClick={() => copy(subscriber.email)}>
                        {copied === subscriber.email ? <Check size={13} /> : <Mail size={13} />} Copiar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="admin-card admin-empty">
          <Users size={22} />
          <p>Aún no hay suscriptoras. Las altas del newsletter aparecerán aquí.</p>
        </div>
      )}
    </div>
  )
}
