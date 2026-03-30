import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import dbConnect from './db/mongodb'
import { Admin, Buyer, VerificationToken } from './db/models'

// Extend session types
declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      email: string
      name: string
      role: 'admin' | 'buyer'
    }
  }
  interface User {
    id: string
    role: 'admin' | 'buyer'
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string
    role: 'admin' | 'buyer'
  }
}

export const authOptions: NextAuthOptions = {
  providers: [
    // Admin login
    CredentialsProvider({
      id: 'admin-credentials',
      name: 'Admin',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        await dbConnect()
        const admin = await Admin.findOne({ email: credentials.email })

        if (!admin) return null

        const isValid = await bcrypt.compare(credentials.password, admin.passwordHash)
        if (!isValid) return null

        return {
          id: admin.id,
          email: admin.email,
          name: admin.name,
          role: 'admin',
        }
      },
    }),

    // Buyer login (Traditional)
    CredentialsProvider({
      id: 'buyer-credentials',
      name: 'Buyer',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        await dbConnect()
        const buyer = await Buyer.findOne({ email: credentials.email })

        if (!buyer || !buyer.passwordHash) return null

        const isValid = await bcrypt.compare(credentials.password, buyer.passwordHash)
        if (!isValid) return null

        return {
          id: buyer.id,
          email: buyer.email,
          name: buyer.name,
          role: 'buyer',
        }
      },
    }),

    // Buyer login (Magic Link)
    CredentialsProvider({
      id: 'buyer-magic-link',
      name: 'Magic Link',
      credentials: {
        email: { label: 'Email', type: 'email' },
        token: { label: 'Token', type: 'text' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.token) return null

        await dbConnect()
        const verificationToken = await VerificationToken.findOne({
          email: credentials.email,
          token: credentials.token,
          expiresAt: { $gt: new Date() },
          used: false,
          type: 'magic-link'
        })

        if (!verificationToken) return null

        // Mark token as used
        verificationToken.used = true
        await verificationToken.save()

        const buyer = await Buyer.findOne({ email: credentials.email })
        
        // If buyer doesn't exist but has a token, it means they might be a pre-Mongoose user
        // or something went wrong. But usually checkout creates the buyer.
        if (!buyer) return null

        return {
          id: buyer.id,
          email: buyer.email,
          name: buyer.name,
          role: 'buyer',
        }
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = (user as any).role
      }
      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id
        session.user.role = token.role
      }
      return session
    },
  },

  pages: {
    signIn: '/login',
    error: '/login',
  },

  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },

  secret: process.env.NEXTAUTH_SECRET,
  cookies: {
    sessionToken: {
      name: `next-auth.session-token`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
        domain: process.env.NODE_ENV === 'production' && process.env.NEXT_PUBLIC_STORE_DOMAIN ? `.${process.env.NEXT_PUBLIC_STORE_DOMAIN}` : undefined,
      },
    },
  },
}
