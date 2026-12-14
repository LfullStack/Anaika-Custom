import serverless from 'serverless-http'
import { app, ensureStore } from '../../server/index.js'

let ready = null
const wrapped = serverless(app, {
  binary: ['image/*', 'application/octet-stream'],
})

export const handler = async (event, context) => {
  // Evita que Netlify espere a que el event loop quede vacío
  context.callbackWaitsForEmptyEventLoop = false
  if (!ready) ready = ensureStore()
  await ready
  return wrapped(event, context)
}
