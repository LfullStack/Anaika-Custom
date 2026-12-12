export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export interface CheckoutValues {
  name: string
  phone: string
  email: string
  address: string
  city: string
  notes: string
}

export type CheckoutErrors = Partial<Record<keyof CheckoutValues, string>>

export function validateCheckout(values: CheckoutValues, shipping: 'envio' | 'recogida'): CheckoutErrors {
  const errors: CheckoutErrors = {}
  if (values.name.trim().length < 3) errors.name = 'Escribe tu nombre y apellido.'
  const digits = values.phone.replace(/\D/g, '')
  if (digits.length < 7) errors.phone = 'Ingresa un teléfono válido.'
  if (values.email.trim() && !emailPattern.test(values.email.trim())) errors.email = 'El correo no es válido.'
  if (values.city.trim().length < 2) errors.city = 'Indica tu ciudad.'
  if (shipping === 'envio' && values.address.trim().length < 5) {
    errors.address = 'Escribe una dirección completa.'
  }
  return errors
}

export function isValidEmail(value: string): boolean {
  return emailPattern.test(value.trim())
}
