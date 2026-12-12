import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { useEscape, useLockBody } from '../../hooks/useUi'
import { cn } from '../../lib/cn'

interface ModalProps {
  open: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  className?: string
  labelledBy?: string
}

export function Modal({ open, onClose, title, children, className, labelledBy }: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  useLockBody(open)
  useEscape(onClose, open)

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    const timer = window.setTimeout(() => {
      const focusable = panelRef.current?.querySelector<HTMLElement>(
        'input, button, textarea, select, a[href], [tabindex]:not([tabindex="-1"])',
      )
      focusable?.focus()
    }, 30)
    return () => {
      window.clearTimeout(timer)
      previous?.focus()
    }
  }, [open])

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== 'Tab' || !panelRef.current) return
    const focusable = Array.from(
      panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((el) => el.offsetParent !== null)
    if (!focusable.length) return
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  if (!open) return null

  return createPortal(
    <div className="modal-overlay" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div
        className={cn('modal-panel', className)}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy || (title ? 'modal-title' : undefined)}
        ref={panelRef}
        onKeyDown={handleKeyDown}
      >
        {title ? (
          <div className="modal-head">
            <h2 id="modal-title">{title}</h2>
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Cerrar">
              <X size={19} />
            </button>
          </div>
        ) : (
          <button type="button" className="modal-close icon-btn" onClick={onClose} aria-label="Cerrar">
            <X size={19} />
          </button>
        )}
        {children}
      </div>
    </div>,
    document.body,
  )
}
