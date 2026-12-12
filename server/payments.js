// Arquitectura de pagos preparada para una pasarela futura.
// No procesa pagos reales: el flujo actual confirma el pedido por WhatsApp.
// Para activarla, implementa `createPaymentIntent` con el proveedor elegido
// y agrega su confirmación en el endpoint de pedidos.

export const provider = process.env.PAYMENT_PROVIDER || 'none'

export async function createPaymentIntent({ orderNumber, amount, currency = 'COP' }) {
  if (provider === 'none') {
    return {
      provider: 'none',
      status: 'not_configured',
      reference: orderNumber,
      amount,
      currency,
    }
  }

  // Ejemplo de contrato para una pasarela:
  // const session = await gateway.checkout.sessions.create({ ... })
  // return { provider, status: 'pending', reference: session.id, redirectUrl: session.url }
  throw new Error(`La pasarela "${provider}" aún no está implementada.`)
}
