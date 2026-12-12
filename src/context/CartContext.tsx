import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { CartItem } from '../types'
import { readStorage, writeStorage } from '../lib/storage'

const CART_KEY = 'anaika:cart'

interface CartContextValue {
  items: CartItem[]
  count: number
  subtotal: number
  isDrawerOpen: boolean
  addItem: (item: CartItem) => void
  updateQuantity: (key: string, quantity: number) => void
  removeItem: (key: string) => void
  clearCart: () => void
  openDrawer: () => void
  closeDrawer: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => readStorage<CartItem[]>(CART_KEY, []))
  const [isDrawerOpen, setDrawerOpen] = useState(false)

  useEffect(() => {
    writeStorage(CART_KEY, items)
  }, [items])

  const addItem = useCallback((item: CartItem) => {
    setItems((current) => {
      const mergeable = !item.personalization
      if (mergeable) {
        const existing = current.find(
          (line) =>
            !line.personalization &&
            line.productId === item.productId &&
            line.size === item.size &&
            line.color.name === item.color.name,
        )
        if (existing) {
          return current.map((line) =>
            line.key === existing.key
              ? { ...line, quantity: Math.min(10, line.quantity + item.quantity) }
              : line,
          )
        }
      }
      return [...current, item]
    })
    setDrawerOpen(true)
  }, [])

  const updateQuantity = useCallback((key: string, quantity: number) => {
    setItems((current) =>
      current.map((line) =>
        line.key === key ? { ...line, quantity: Math.max(1, Math.min(10, quantity)) } : line,
      ),
    )
  }, [])

  const removeItem = useCallback((key: string) => {
    setItems((current) => current.filter((line) => line.key !== key))
  }, [])

  const clearCart = useCallback(() => setItems([]), [])
  const openDrawer = useCallback(() => setDrawerOpen(true), [])
  const closeDrawer = useCallback(() => setDrawerOpen(false), [])

  const count = useMemo(() => items.reduce((sum, line) => sum + line.quantity, 0), [items])
  const subtotal = useMemo(
    () => items.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0),
    [items],
  )

  const value = useMemo(
    () => ({
      items,
      count,
      subtotal,
      isDrawerOpen,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      openDrawer,
      closeDrawer,
    }),
    [
      items,
      count,
      subtotal,
      isDrawerOpen,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      openDrawer,
      closeDrawer,
    ],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart debe usarse dentro de CartProvider')
  return context
}
