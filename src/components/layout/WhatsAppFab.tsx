import { MessageCircle } from 'lucide-react'
import { useSettings } from '../../context/SettingsContext'
import { whatsappUrl } from '../../lib/format'

export function WhatsAppFab() {
  const { settings } = useSettings()
  const url = whatsappUrl(
    settings.whatsapp,
    'Hola ANAIKA, quiero personalizar un suéter. ¿Me pueden ayudar?',
  )
  return (
    <a
      className="whatsapp-fab"
      href={url}
      target="_blank"
      rel="noreferrer"
      aria-label="Escríbenos por WhatsApp"
    >
      <MessageCircle size={23} />
      <span>Hablemos</span>
    </a>
  )
}
