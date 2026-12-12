import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  ArrowUpRight,
  Boxes,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Settings,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { Logo } from '../../components/ui/Logo'
import { cn } from '../../lib/cn'
import { useLockBody } from '../../hooks/useUi'

const links = [
  { to: '/admin', label: 'Resumen', icon: LayoutDashboard, end: true },
  { to: '/admin/pedidos', label: 'Pedidos', icon: ShoppingBag },
  { to: '/admin/productos', label: 'Productos', icon: Package },
  { to: '/admin/inventario', label: 'Inventario', icon: Boxes },
  { to: '/admin/disenos', label: 'Diseños', icon: Sparkles },
  { to: '/admin/mensajes', label: 'Mensajes', icon: MessageSquare },
  { to: '/admin/ajustes', label: 'Ajustes', icon: Settings },
]

export function AdminLayout() {
  const { email, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  useLockBody(menuOpen)

  const current = links.find((link) =>
    link.end ? location.pathname === link.to : location.pathname.startsWith(link.to),
  )

  return (
    <div className="admin-shell">
      <aside className={cn('admin-sidebar', menuOpen && 'is-open')}>
        <div className="admin-sidebar__head">
          <Logo compact />
          <button type="button" className="icon-btn admin-sidebar__close" onClick={() => setMenuOpen(false)} aria-label="Cerrar menú">
            <X size={20} />
          </button>
        </div>
        <nav className="admin-nav" aria-label="Navegación administrativa">
          {links.map((link) => {
            const Icon = link.icon
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) => cn(isActive && 'is-active')}
              >
                <Icon size={17} />
                <span>{link.label}</span>
              </NavLink>
            )
          })}
        </nav>
        <div className="admin-sidebar__foot">
          <Link to="/" className="admin-sidebar__store" target="_blank" rel="noreferrer">
            <ExternalLink size={15} /> Ver la tienda
          </Link>
          <div className="admin-user">
            <span className="admin-user__avatar">{email?.charAt(0).toUpperCase() || 'A'}</span>
            <div>
              <strong>{email}</strong>
              <span>Administradora</span>
            </div>
            <button type="button" className="icon-btn icon-btn--sm" onClick={logout} aria-label="Cerrar sesión" title="Cerrar sesión">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
      {menuOpen ? <div className="admin-sidebar__overlay" onClick={() => setMenuOpen(false)} aria-hidden="true" /> : null}

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar__left">
            <button type="button" className="icon-btn admin-menu-toggle" onClick={() => setMenuOpen(true)} aria-label="Abrir menú">
              <Menu size={20} />
            </button>
            <div>
              <span>ANAIKA / Panel</span>
              <h1>{current?.label || 'Administración'}</h1>
            </div>
          </div>
          <div className="admin-topbar__right">
            <Link to="/" className="chip" target="_blank" rel="noreferrer">
              Ir a la tienda <ArrowUpRight size={14} />
            </Link>
            <span className="admin-topbar__badge">EN LÍNEA</span>
          </div>
        </header>
        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
