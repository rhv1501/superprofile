// Client-side Meta Pixel / Facebook Pixel helper
declare global {
  interface Window {
    fbq: (type: string, event: string, params?: Record<string, unknown>) => void
  }
}

export const FB_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID

export function pageview() {
  if (typeof window !== 'undefined' && window.fbq) {
    window.fbq('track', 'PageView')
  }
}

export function trackEvent(name: string, options?: Record<string, unknown>) {
  if (typeof window !== 'undefined' && window.fbq) {
    window.fbq('track', name, options)
  }
}

export const pixelEvents = {
  viewContent: (productId: string, productName: string, value: number) =>
    trackEvent('ViewContent', {
      content_ids: [productId],
      content_type: 'product',
      content_name: productName,
      value: value / 100,
      currency: 'INR',
    }),

  addToCart: (productId: string, productName: string, value: number) =>
    trackEvent('AddToCart', {
      content_ids: [productId],
      content_type: 'product',
      content_name: productName,
      value: value / 100,
      currency: 'INR',
    }),

  initiateCheckout: (value: number) =>
    trackEvent('InitiateCheckout', {
      value: value / 100,
      currency: 'INR',
    }),

  purchase: (orderId: string, value: number, productIds: string[]) =>
    trackEvent('Purchase', {
      value: value / 100,
      currency: 'INR',
      content_ids: productIds,
      content_type: 'product',
      order_id: orderId,
    }),
}
