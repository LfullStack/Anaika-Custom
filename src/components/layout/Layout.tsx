import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Header } from './Header'
import { Footer } from './Footer'
import { WhatsAppFab } from './WhatsAppFab'
import { CartDrawer } from '../cart/CartDrawer'

function ScrollManager() {
  const location = useLocation()
  useEffect(() => {
    if (location.hash) {
      const node = document.querySelector(location.hash)
      node?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [location.pathname, location.hash])
  return null
}

export function Layout() {
  return (
    <div className="site-shell">
      <a className="skip-link" href="#main">
        Saltar al contenido
      </a>
      <ScrollManager />
      <Header />
      <main id="main">
        <Outlet />
      </main>
      <Footer />
      <WhatsAppFab />
      <CartDrawer />
    </div>
  )
}
