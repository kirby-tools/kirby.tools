import type { CheckoutOpenOptions, Paddle, PaddleEventData } from '@paddle/paddle-js'
import { CheckoutEventNames, initializePaddle } from '@paddle/paddle-js'

const CHECKOUT_ERROR_URL = 'https://repo.kirby.tools/api/checkout-errors'

let paddlePromise: Promise<Paddle | undefined> | undefined

export function usePaddleCheckout() {
  const { paddle } = useRuntimeConfig().public
  const toast = useToast()

  function reportFailure(failure: Pick<PaddleEventData, 'type' | 'code' | 'detail'>) {
    toast.add({
      // A repeated failure pulses the one toast.
      id: 'checkout-failure',
      title: 'Checkout failed',
      description: 'I have been notified. Please get in touch if it keeps failing.',
      color: 'error',
      duration: 0,
      actions: [{ label: 'Get in touch', to: '/contact' }],
    })

    if (import.meta.dev) return

    // A string body is sent as plain text, which needs no CORS preflight.
    navigator.sendBeacon(
      CHECKOUT_ERROR_URL,
      JSON.stringify({
        // The query can carry a license holder.
        page: location.pathname,
        type: failure.type || 'unknown',
        code: failure.code || 'unknown',
        // The license server rejects a longer detail.
        detail: (failure.detail ?? '').slice(0, 1000),
      }),
    )
  }

  async function openCheckout(options: CheckoutOpenOptions) {
    paddlePromise ??= initializePaddle({
      environment: import.meta.dev ? 'sandbox' : 'production',
      token: paddle.clientToken,
    })

    try {
      const paddleInstance = await paddlePromise
      if (!paddleInstance) throw new Error('Paddle.js not available')

      let isCheckoutLoaded = false

      paddleInstance.Update({
        eventCallback(event) {
          if (import.meta.dev) {
            // eslint-disable-next-line no-console
            console.log('Paddle event:', event)
          }

          if (event.name === CheckoutEventNames.CHECKOUT_LOADED) {
            isCheckoutLoaded = true
          }

          // A loaded checkout shows the buyer its own errors, like a mistyped email.
          if (event.name === CheckoutEventNames.CHECKOUT_ERROR && !isCheckoutLoaded) {
            paddleInstance.Checkout.close()
            reportFailure(event)
          }
        },
      })
      paddleInstance.Checkout.open(options)
    } catch (error) {
      console.warn(error)
      reportFailure({
        type: 'front-end_error',
        code: 'checkout_open_failed',
        detail: String(error),
      })
    }
  }

  return { openCheckout }
}
