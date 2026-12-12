import { Route, Routes } from 'react-router-dom'
import { ToastProvider } from './context/ToastContext'
import { SettingsProvider } from './context/SettingsContext'
import { CartProvider } from './context/CartContext'
import { AuthProvider } from './context/AuthContext'
import { Layout } from './components/layout/Layout'
import { ProtectedRoute } from './components/admin/ProtectedRoute'
import { HomePage } from './pages/HomePage'
import { ShopPage } from './pages/ShopPage'
import { ProductPage } from './pages/ProductPage'
import { CustomizerPage } from './pages/CustomizerPage'
import { CartPage } from './pages/CartPage'
import { CheckoutPage } from './pages/CheckoutPage'
import { OrderConfirmationPage } from './pages/OrderConfirmationPage'
import { AboutPage } from './pages/AboutPage'
import { ContactPage } from './pages/ContactPage'
import { FaqPage } from './pages/FaqPage'
import { ShippingPage } from './pages/ShippingPage'
import { ReturnsPage } from './pages/ReturnsPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { AdminLoginPage } from './pages/admin/AdminLoginPage'
import { AdminLayout } from './pages/admin/AdminLayout'
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage'
import { AdminProductsPage } from './pages/admin/AdminProductsPage'
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage'
import { AdminDesignsPage } from './pages/admin/AdminDesignsPage'
import { AdminInventoryPage } from './pages/admin/AdminInventoryPage'
import { AdminMessagesPage } from './pages/admin/AdminMessagesPage'
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage'

export function App() {
  return (
    <ToastProvider>
      <SettingsProvider>
        <AuthProvider>
          <CartProvider>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<HomePage />} />
                <Route path="tienda" element={<ShopPage />} />
                <Route path="producto/:slug" element={<ProductPage />} />
                <Route path="personalizar" element={<CustomizerPage />} />
                <Route path="carrito" element={<CartPage />} />
                <Route path="checkout" element={<CheckoutPage />} />
                <Route path="pedido-confirmado" element={<OrderConfirmationPage />} />
                <Route path="nosotros" element={<AboutPage />} />
                <Route path="contacto" element={<ContactPage />} />
                <Route path="preguntas-frecuentes" element={<FaqPage />} />
                <Route path="envios" element={<ShippingPage />} />
                <Route path="cambios" element={<ReturnsPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>

              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute>
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<AdminDashboardPage />} />
                <Route path="productos" element={<AdminProductsPage />} />
                <Route path="pedidos" element={<AdminOrdersPage />} />
                <Route path="disenos" element={<AdminDesignsPage />} />
                <Route path="inventario" element={<AdminInventoryPage />} />
                <Route path="mensajes" element={<AdminMessagesPage />} />
                <Route path="ajustes" element={<AdminSettingsPage />} />
              </Route>
            </Routes>
          </CartProvider>
        </AuthProvider>
      </SettingsProvider>
    </ToastProvider>
  )
}
