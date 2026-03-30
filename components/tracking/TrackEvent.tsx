'use client'

import { useEffect } from 'react'
import { pixelEvents } from '@/lib/pixel'

interface TrackEventProps {
  event: 'viewContent' | 'addToCart' | 'initiateCheckout' | 'purchase'
  data: any
}

export function TrackEvent({ event, data }: TrackEventProps) {
  useEffect(() => {
    switch (event) {
      case 'viewContent':
        pixelEvents.viewContent(data.id, data.title, data.price)
        break
      case 'purchase':
        pixelEvents.purchase(data.orderId, data.value, data.productIds)
        break
      // Add other cases as needed
    }
  }, [event, data])

  return null
}
