import { setupWorker } from 'msw/browser'
import { handlers } from './api-handlers'

export const worker = setupWorker(...handlers)

export async function startMSW() {
  if (typeof window === 'undefined') return
  
  return worker.start({
    onUnhandledRequest: 'bypass',
    serviceWorker: {
      url: '/mockServiceWorker.js'
    }
  }).catch((error) => {
    console.warn('MSW failed to start, using direct handlers:', error)
  })
}
