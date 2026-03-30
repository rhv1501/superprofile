import { NextResponse } from 'next/server'
import crypto from 'crypto'
import dbConnect from '@/lib/db/mongodb'
import { Product, Buyer, Order, StoreSettings } from '@/lib/db/models'
import { sendOrderReceipt, sendNewSaleNotification } from '@/lib/email'

export async function POST(req: Request) {
  try {
    const { 
      razorpay_payment_id, 
      razorpay_order_id, 
      razorpay_signature,
      productId,
      buyerEmail,
      buyerName
    } = await req.json()

    // 1. Verify Signature
    const secret = process.env.RAZORPAY_KEY_SECRET || ''
    const generated_signature = crypto
      .createHmac('sha256', secret)
      .update(razorpay_order_id + '|' + razorpay_payment_id)
      .digest('hex')

    if (generated_signature !== razorpay_signature) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
    }

    // 2. Process Order in DB
    await dbConnect()
    const product = await Product.findById(productId)

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }

    let buyer = await Buyer.findOne({ email: buyerEmail })
    
    if (!buyer) {
      buyer = await Buyer.create({
        email: buyerEmail,
        name: buyerName,
        isVerified: true,
      })
    } else {
      // Update name if it's different and current name is empty or numeric
      if (buyer.name !== buyerName) {
        buyer.name = buyerName
        await buyer.save()
      }
    }
    
    const newOrder = await Order.create({
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
      amount: product.price,
      status: 'PAID',
      buyerEmail,
      buyerName,
      buyerId: buyer.id,
      items: [{
        productId: product.id,
        price: product.price,
        isUpsell: false,
      }]
    })

    const orderId = newOrder.id

    // 3. Send Emails
    const settings = await StoreSettings.findOne()
    if (settings) {
      // To Buyer
      sendOrderReceipt({
        buyerName,
        buyerEmail,
        storeName: settings.storeName,
        brandColor: settings.brandColor,
        orderId: orderId,
        products: [{ title: product.title, price: product.price }],
        totalAmount: product.price,
        appUrl: process.env.NEXT_PUBLIC_APP_URL || 'https://mithali.com',
      }).catch(console.error)

      // To Admin
      sendNewSaleNotification({
        adminEmail: process.env.ADMIN_EMAIL || settings.emailFromAddress || '',
        storeName: settings.storeName,
        brandColor: settings.brandColor,
        buyerName,
        buyerEmail,
        products: [{ title: product.title, price: product.price }],
        totalAmount: product.price,
      }).catch(console.error)
    }

    return NextResponse.json({ 
      success: true, 
      orderId: orderId,
      upsellProductId: product.upsellProductId 
    })
  } catch (error: any) {
    console.error('Payment Verification Error:', error)
    return NextResponse.json({ error: 'Verification failed' }, { status: 500 })
  }
}
