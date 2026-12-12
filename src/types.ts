export type GarmentType = 'crewneck' | 'hoodie'
export type DesignSide = 'front' | 'back'

export interface PrintArea {
  x: number
  y: number
  width: number
  height: number
}

export interface ProductColor {
  name: string
  hex: string
}

export interface Product {
  id: string
  slug: string
  name: string
  category: string
  price: number
  compareAtPrice: number | null
  shortDescription: string
  description: string
  story: string
  composition: string
  care: string
  fit: string
  garmentType: GarmentType
  images: string[]
  colors: ProductColor[]
  sizes: string[]
  badge: string | null
  featured: boolean
  isNew: boolean
  bestseller: boolean
  stock: number
  active: boolean
  personalizable: boolean
  available?: boolean
  printAreas: {
    front: PrintArea
    back: PrintArea
  }
  createdAt: string
}

interface BaseDesignElement {
  id: string
  x: number
  y: number
  rotation: number
  opacity: number
  zIndex: number
}

export interface ImageDesignElement extends BaseDesignElement {
  type: 'image'
  src: string
  width: number
  aspect: number
}

export interface TextDesignElement extends BaseDesignElement {
  type: 'text'
  text: string
  fontFamily: string
  fontSize: number
  color: string
  fontWeight: number | string
  fontStyle: 'normal' | 'italic'
  letterSpacing: number
  textAlign: 'left' | 'center' | 'right'
}

export type DesignElement = ImageDesignElement | TextDesignElement

export interface Personalization {
  side: DesignSide
  sides: {
    front: DesignElement[]
    back: DesignElement[]
  }
  color: string
  colorName: string
  garmentType: GarmentType
  printAreas: {
    front: PrintArea
    back: PrintArea
  }
  notes?: string
}

export interface CartItem {
  key: string
  productId: string
  slug: string
  name: string
  image: string
  unitPrice: number
  quantity: number
  size: string
  color: ProductColor
  personalization?: Personalization
  customizationFee?: number
}

export interface StoreSettings {
  whatsapp: string
  email: string
  instagram: string
  tiktok: string
  city: string
  address: string
  shippingCost: number
  freeShippingThreshold: number
  announcement: string
}

export interface Customer {
  name: string
  phone: string
  email?: string
  address: string
  city: string
  notes?: string
}

export interface OrderItem {
  productId: string
  slug: string
  name: string
  image: string
  size: string
  color: ProductColor
  quantity: number
  unitPrice: number
  lineTotal: number
  personalization: Personalization | null
}

export type OrderStatus =
  | 'pendiente'
  | 'confirmado'
  | 'en producción'
  | 'enviado'
  | 'entregado'
  | 'cancelado'

export interface Order {
  id: string
  orderNumber: string
  customer: Customer
  items: OrderItem[]
  subtotal: number
  shippingCost: number
  total: number
  paymentMethod: 'whatsapp' | 'transferencia' | 'contraentrega'
  shippingMethod: 'envio' | 'recogida'
  status: OrderStatus
  createdAt: string
  updatedAt: string
}

export interface SavedDesign {
  id: string
  savedAt: string
  productId: string
  productName: string
  productSlug: string
  size: string
  side: DesignSide
  sides: {
    front: DesignElement[]
    back: DesignElement[]
  }
  color: ProductColor
  garmentType: GarmentType
  printAreas: {
    front: PrintArea
    back: PrintArea
  }
}

export interface AdminStats {
  orders: number
  pending: number
  revenue: number
  products: number
  activeProducts: number
  lowStock: number
  outOfStock: number
  subscribers: number
  messages: number
  designs: number
  recentOrders: Order[]
}

export interface DesignRecord {
  orderNumber: string
  orderId: string
  customer: Customer
  status: OrderStatus
  createdAt: string
  productName: string
  size: string
  color: ProductColor
  personalization: Personalization
}

export interface ContactMessage {
  id: string
  name: string
  email: string
  message: string
  createdAt: string
  read: boolean
}
