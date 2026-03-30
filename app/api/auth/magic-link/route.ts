import { NextResponse } from 'next/server'
import dbConnect from '@/lib/db/mongodb'
import { Buyer, VerificationToken, StoreSettings } from '@/lib/db/models'
import { v4 as uuidv4 } from 'uuid'
import { sendMagicLinkEmail } from '@/lib/email'

export async function POST(req: Request) {
  try {
    const { email } = await req.json()

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 })
    }

    await dbConnect()
    
    // Check if buyer exists
    const buyer = await Buyer.findOne({ email })
    if (!buyer) {
      return NextResponse.json({ error: 'No account found with this email. Please purchase a product first.' }, { status: 404 })
    }

    // Generate token
    const token = uuidv4()
    const expiresAt = new Date(Date.now() + 3600000) // 1 hour

    await VerificationToken.create({
      email,
      token,
      expiresAt,
      type: 'magic-link'
    })

    const settings = await StoreSettings.findOne()
    
    // Send email
    await sendMagicLinkEmail({
      buyerName: buyer.name,
      buyerEmail: email,
      token,
      storeName: settings?.storeName || 'Mithali',
      brandColor: settings?.brandColor || '#7c3aed',
      appUrl: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
    })

    return NextResponse.json({ message: 'Magic link sent! Please check your email.' })
  } catch (error: any) {
    console.error('Magic Link Error:', error)
    return NextResponse.json({ error: 'Failed to send magic link' }, { status: 500 })
  }
}
