import dbConnect from '@/lib/db/mongodb'
import { Product } from '@/lib/db/models'
import { NextResponse } from 'next/server'
import { razorpay, generateReceiptId } from '@/lib/razorpay'

export async function POST(req: Request) {
  try {
    const { productId, buyerEmail, buyerName } = await req.json()

    if (!productId || !buyerEmail) {
      return NextResponse.json({ error: 'Missing product or email' }, { status: 400 })
    }

    await dbConnect()
    const product = await Product.findById(productId)

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }

    // Create Razorpay Order
    const order = await razorpay.orders.create({
      amount: product.price, // Amount in paise
      currency: 'INR',
      receipt: generateReceiptId(),
      notes: {
        productId: product.id,
        buyerEmail,
        buyerName,
      },
    })

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    })
  } catch (error: any) {
    console.error('Razorpay Order Creation Error:', error)
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 })
  }
}
