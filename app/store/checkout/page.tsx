'use client'

import { Suspense, useState, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { toast } from 'react-hot-toast'
import Script from 'next/script'
import { formatCurrency } from '@/lib/utils'
import { useSession } from 'next-auth/react'
import Image from 'next/image'

function CheckoutForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { data: session } = useSession()
  const productId = searchParams.get('productId')
  
  const [product, setProduct] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [paying, setPaying] = useState(false)
  const [formData, setFormData] = useState({
    name: session?.user?.name || '',
    email: session?.user?.email || '',
  })

  useEffect(() => {
    if (!productId) {
      router.push('/')
      return
    }

    fetch(`/api/products/${productId}`)
      .then(res => res.json())
      .then(data => {
        setProduct(data)
        setLoading(false)
      })
      .catch(() => {
        toast.error('Product not found')
        router.push('/')
      })
  }, [productId, router])

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault()
    setPaying(true)

    try {
      // 1. Create order on server
      const res = await fetch('/api/checkout/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          buyerName: formData.name,
          buyerEmail: formData.email
        }),
      })

      const orderData = await res.json()
      if (!res.ok) throw new Error(orderData.error)

      // 2. Open Razorpay Checkout
      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'Mithali',
        description: `Purchase: ${product.title}`,
        order_id: orderData.orderId,
        handler: async function (response: any) {
          // 3. Verify on server
          const verifyRes = await fetch('/api/checkout/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              ...response,
              productId,
              buyerName: formData.name,
              buyerEmail: formData.email
            }),
          })

          const verifyData = await verifyRes.json()
          if (verifyRes.ok) {
            toast.success('Payment Successful!')
            router.push(`/thank-you?orderId=${verifyData.orderId}&productId=${productId}`)
          } else {
            toast.error('Verification failed. Contact support.')
          }
        },
        prefill: {
          name: formData.name,
          email: formData.email,
        },
        theme: {
          color: '#7c3aed',
        },
      }

      const rzp = new (window as any).Razorpay(options)
      rzp.on('payment.failed', function (response: any) {
        toast.error('Payment failed: ' + response.error.description)
      })
      rzp.open()
    } catch (err: any) {
      toast.error(err.message || 'Something went wrong')
    } finally {
      setPaying(false)
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center py-24">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-violet-500"></div>
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12">
      {/* Order Summary */}
      <div className="space-y-8 order-2 md:order-1">
        <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-8 sticky top-12">
          <h2 className="text-xl font-bold text-white mb-6">Order Summary</h2>
          <div className="flex gap-4 mb-6 border-b border-slate-800 pb-6">
            <div className="relative w-16 h-16 bg-slate-800 rounded-xl flex-shrink-0 overflow-hidden">
              {product.thumbnailUrl ? (
                <Image src={product.thumbnailUrl} alt={product.title} fill className="object-cover" />
              ) : null}
            </div>
            <div className="flex-grow">
              <h3 className="font-bold text-white text-sm">{product.title}</h3>
              <p className="text-slate-500 text-xs">{product.type}</p>
            </div>
            <span className="font-bold text-white text-sm">{formatCurrency(product.price)}</span>
          </div>
          
          <div className="space-y-3 mb-8">
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Subtotal</span>
              <span className="text-slate-300">{formatCurrency(product.price)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Discount</span>
              <span className="text-emerald-400">-₹0.00</span>
            </div>
            <div className="flex justify-between pt-3 border-t border-slate-800 font-bold text-white text-lg">
              <span>Total</span>
              <span>{formatCurrency(product.price)}</span>
            </div>
          </div>

          <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-800 mb-6">
            <p className="text-xs text-slate-500 leading-relaxed italic">
              Secure transaction processed by Razorpay. Your details are safe and encrypted.
            </p>
          </div>
        </div>
      </div>

      {/* Checkout Form */}
      <div className="space-y-8 order-1 md:order-2">
        <div className="text-center md:text-left">
          <h1 className="text-3xl font-extrabold text-white tracking-tight mb-2">Checkout</h1>
          <p className="text-slate-400">Please provide your details to complete the purchase.</p>
        </div>

        <form onSubmit={handlePayment} className="space-y-6">
          <section className="space-y-4">
            <Input 
              label="Full Name" 
              placeholder="Enter your name"
              required
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
            />
            <Input 
              label="Email Address" 
              type="email" 
              placeholder="Where should we send the product?"
              required
              value={formData.email}
              onChange={e => setFormData({...formData, email: e.target.value})}
            />
            <p className="text-[10px] text-slate-500 ml-1">
              A copy of the receipt and access link will be sent to this email.
            </p>
          </section>

          <Button 
            type="submit" 
            className="w-full h-14 text-lg font-bold rounded-2xl shadow-xl shadow-violet-500/20"
            isLoading={paying}
          >
            Pay {formatCurrency(product.price)} Now
          </Button>
        </form>
      </div>
    </div>
  )
}

export default function CheckoutPage() {

  return (
    <div className="min-h-screen bg-[#0a0a0f] py-12 px-4">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" />
      
      <Suspense fallback={
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-violet-500"></div>
        </div>
      }>
        <CheckoutForm />
      </Suspense>
    </div>
  )
}
