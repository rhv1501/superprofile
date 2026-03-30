import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import dbConnect from '@/lib/db/mongodb'
import { Buyer } from '@/lib/db/models'
import { sendWelcomeEmail } from '@/lib/email'
import { getStoreSettings } from '@/lib/server-utils'

export async function POST(req: Request) {
  try {
    const { name, email, password } = await req.json()

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    await dbConnect()
    const existingUser = await Buyer.findOne({ email })

    if (existingUser) {
      return NextResponse.json(
        { error: 'Email already registered' },
        { status: 400 }
      )
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    const newUser = await Buyer.create({
      name,
      email,
      passwordHash: hashedPassword,
    })

    const id = newUser.id

    const settings = await getStoreSettings()
    
    // Send welcome email asynchronously
    if (settings) {
      sendWelcomeEmail({
        buyerName: name,
        buyerEmail: email,
        storeName: settings.storeName,
        brandColor: settings.brandColor,
        appUrl: process.env.NEXT_PUBLIC_APP_URL || 'https://mithali.com',
      }).catch(console.error)
    }

    return NextResponse.json(
      { message: 'Registration successful', id },
      { status: 201 }
    )
  } catch (error) {
    console.error('Registration error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
