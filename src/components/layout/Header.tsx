import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Menu, Search, ShoppingBag, X } from 'lucide-react'
import { navLinks } from '../../data/site'
import { useCart } from '../../context/CartContext'
import { useLockBody } from '../../hooks/useUi'
import { useSettings } from '../../context/SettingsContext'
import { Logo } from '../ui/Logo'
import { Modal } from '../ui/Modal'

function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [term, setTerm] = useState('')
  const navigate = useNavigate()

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const query = term.trim()
    onClose()
    navigate(query ? `/tienda?q=${encodeURIComponent(query)}` : '/tienda')
  }

  return (
    <Modal open={open} onClose={onClose} title="Buscar en ANAIKA" className="search-modal">
      <form onSubmit={submit} className="search-form">
        <Search size={20} aria-hidden="true" />
        <input
          type="search"
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          placeholder="Suéter, hoodie, edición limitada…"
          aria-label="Buscar productos"
          autoComplete="off"
        />
        <button type="submit" className="btn btn--primary btn--small">
          Buscar
        </button>
      </form>
      <div className="search-suggestions">
        <span>Búsquedas populares</span>
        <div>
          {['Suéter Aura', 'Hoodie', 'Fucsia', 'Edición limitada'].map((suggestion) => (
            <button
              type="button"
              key={suggestion}
              onClick={() => {
                onClose()
                navigate(`/tienda?q=${encodeURIComponent(suggestion)}`)
              }}
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>
    </Modal>
  )
}

function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const location = useLocation()
  useLockBody(open)

  useEffect(() => {
    onClose()
    // Cierra el menú cuando cambia la ruta.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname])

  return (
    <div className={`mobile-menu ${open ? 'is-open' : ''}`} aria-hidden={!open}>
      <div className="mobile-menu__top">
        <Logo compact />
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Cerrar menú">
          <X size={22} />
        </button>
      </div>
      <nav className="mobile-menu__nav" aria-label="Menú principal móvil">
        {navLinks.map((link, index) => (
          <Link
            to={link.to}
            key={link.to}
            style={{ transitionDelay: open ? `${80 + index * 45}ms` : '0ms' }}
            tabIndex={open ? 0 : -1}
          >
            <span>{link.label}</span>
            <em>0{index + 1}</em>
          </Link>
        ))}
      </nav>
      <div className="mobile-menu__foot">
        <Link to="/tienda" className="btn btn--primary btn--full" tabIndex={open ? 0 : -1}>
          Ver la colección
        </Link>
        <Link to="/personalizar" className="btn btn--outline btn--full" tabIndex={open ? 0 : -1}>
          Personaliza tu suéter
        </Link>
        <p>Hecho a tu medida · Envíos a toda Colombia</p>
      </div>
    </div>
  )
}

export function Header() {
  const { count, openDrawer } = useCart()
  const { settings } = useSettings()
  const [searchOpen, setSearchOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const menuButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <div className="announcement">
        <div className="container announcement__inner">
          <span className="announcement__dot" aria-hidden="true" />
          <p>{settings.announcement}</p>
          <div className="announcement__links">
            <Link to="/envios">Envíos</Link>
            <Link to="/cambios">Cambios</Link>
            <a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noreferrer">
              WhatsApp
            </a>
          </div>
        </div>
      </div>

      <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="container site-header__inner">
          <button
            type="button"
            className="icon-btn nav-toggle"
            aria-label="Abrir menú"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
            ref={menuButton}
          >
            <Menu size={22} />
          </button>

          <Logo />

          <nav className="desktop-nav" aria-label="Navegación principal">
            {navLinks.map((link) => {
              const active =
                link.to === '/' ? location.pathname === '/' : location.pathname.startsWith(link.to)
              return (
                <Link key={link.to} to={link.to} className={active ? 'is-active' : ''}>
                  {link.label}
                </Link>
              )
            })}
          </nav>

          <div className="header-actions">
            <button type="button" className="icon-btn" onClick={() => setSearchOpen(true)} aria-label="Buscar productos">
              <Search size={20} />
            </button>
            <button type="button" className="icon-btn cart-button" onClick={openDrawer} aria-label={`Abrir carrito, ${count} productos`}>
              <ShoppingBag size={20} />
              {count > 0 ? <span className="cart-count">{count > 9 ? '9+' : count}</span> : null}
            </button>
          </div>
        </div>
      </header>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  )
}
